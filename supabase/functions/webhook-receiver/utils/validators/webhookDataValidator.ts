
import { createSupabaseClient } from "../supabaseClient.ts";

// Validate the webhook data schema and structure
export function validateWebhookData(webhookData: any) {
  if (!webhookData) {
    console.error('🚨 ERROR: Webhook data is missing or null');
    return false;
  }

  // Check for required fields
  const requiredFields = ['call_id', 'to', 'from'];
  const missingFields = requiredFields.filter(field => {
    // Special case for call_id which might be in c_id instead
    if (field === 'call_id' && webhookData.c_id) {
      return false;
    }
    return !webhookData[field];
  });

  if (missingFields.length > 0) {
    console.error('🚨 ERROR: Missing required fields in webhook data:', missingFields.join(', '));
    return false;
  }

  // Perform additional data structure validation
  try {
    // Verify data can be serialized as JSON (important for database insertion)
    const jsonString = JSON.stringify(webhookData);
    console.log('✅ DIAGNOSTIC: Data is JSON serializable, size:', jsonString.length);
    
    // Check nested objects like variables and metadata
    if (webhookData.variables && typeof webhookData.variables !== 'object') {
      console.error('🚨 ERROR: variables field is not a proper object:', typeof webhookData.variables);
      return false;
    }
    
    if (webhookData.metadata && typeof webhookData.metadata !== 'object') {
      console.error('🚨 ERROR: metadata field is not a proper object:', typeof webhookData.metadata);
      return false;
    }
  } catch (error) {
    console.error('🚨 ERROR: Webhook data cannot be serialized to JSON:', error.message);
    return false;
  }

  return true;
}

// Validate database access permissions
export async function validateDatabaseAccess(supabaseClient: any) {
  try {
    console.log('🔍 DIAGNOSTIC: Validating database access permissions...');
    
    // Try a simple read operation to validate read permissions
    const { data: readData, error: readError } = await supabaseClient
      .from('webhook_calls')
      .select('id')
      .limit(1);
      
    if (readError) {
      console.error('🚨 ERROR: Read permission check failed:', readError.message);
      console.error('🚨 ERROR CODE:', readError.code);
      console.error('🚨 ERROR DETAILS:', readError.details || 'No details available');
      return false;
    }
    
    // Test insertion capability to validate write permissions
    const testPayload = {
      call_data: { test: true, timestamp: new Date().toISOString() },
      processed: false
    };
    
    console.log('🔍 DIAGNOSTIC: Testing database insertion capability...');
    console.log('🔍 DIAGNOSTIC: Test payload:', JSON.stringify(testPayload));
    
    const { data: writeData, error: writeError } = await supabaseClient
      .from('webhook_calls')
      .insert(testPayload)
      .select('*');
      
    if (writeError) {
      console.error('🚨 ERROR: Write permission check failed:', writeError.message);
      console.error('🚨 ERROR CODE:', writeError.code);
      console.error('🚨 ERROR DETAILS:', writeError.details || 'No details available');
      return false;
    }
    
    if (!writeData || writeData.length === 0) {
      console.warn('⚠️ WARNING: Test record appears to have been inserted but no data returned');
      
      // Try to confirm if the insert actually happened
      console.log('🔍 DIAGNOSTIC: Verifying if test insert was successful...');
      
      // Try to query for recent test records
      const { data: verifyData, error: verifyError } = await supabaseClient
        .from('webhook_calls')
        .select('*')
        .eq('call_data->test', true)
        .order('received_at', { ascending: false })
        .limit(5);
        
      if (verifyError) {
        console.error('🚨 ERROR: Verification query failed:', verifyError.message);
      } else if (verifyData && verifyData.length > 0) {
        console.log('✅ SUCCESS: Found recently inserted test records:', verifyData.length);
        // Record the IDs to confirm they exist
        const ids = verifyData.map((record: any) => record.id).join(', ');
        console.log('📊 TEST RECORD IDs:', ids);
        
        // Try to directly fetch one of these records to confirm visibility
        if (verifyData[0]?.id) {
          const { data: directData, error: directError } = await supabaseClient
            .from('webhook_calls')
            .select('*')
            .eq('id', verifyData[0].id)
            .single();
            
          if (directError) {
            console.error('🚨 ERROR: Direct record fetch failed:', directError.message);
          } else if (directData) {
            console.log('✅ SUCCESS: Direct fetch of test record confirmed:', directData.id);
          } else {
            console.error('🚨 ERROR: Direct fetch returned no data despite record existing');
          }
        }
      } else {
        console.error('🚨 ERROR: No recently inserted test records found - inserts may be failing silently');
      }
    } else {
      console.log('✅ SUCCESS: Test record inserted successfully with ID:', writeData[0]?.id);
      
      // Now verify we can fetch this specific record
      if (writeData[0]?.id) {
        const { data: verifyData, error: verifyError } = await supabaseClient
          .from('webhook_calls')
          .select('*')
          .eq('id', writeData[0].id)
          .single();
          
        if (verifyError) {
          console.error('🚨 ERROR: Verification fetch failed:', verifyError.message);
        } else if (verifyData) {
          console.log('✅ SUCCESS: Verification fetch confirmed record exists');
        } else {
          console.error('🚨 ERROR: Verification fetch returned no data despite successful insertion');
        }
      }
    }
    
    console.log('✅ SUCCESS: Database access validation passed');
    return true;
  } catch (error) {
    console.error('🚨 ERROR: Database access validation failed:', error.message);
    console.error('Stack trace:', error.stack);
    return false;
  }
}

// Explicitly test transaction behavior to check if our data is being committed
export async function testTransactionBehavior(supabaseClient: any) {
  try {
    console.log('🔍 DIAGNOSTIC: Testing transaction behavior...');
    
    // Create a unique identifier for this test
    const testId = crypto.randomUUID();
    console.log('🔍 DIAGNOSTIC: Test ID:', testId);
    
    // Insert with this unique test ID
    const { data: insertData, error: insertError } = await supabaseClient
      .from('webhook_calls')
      .insert({
        call_data: { test_transaction: true, test_id: testId, timestamp: new Date().toISOString() },
        processed: false
      })
      .select();
      
    if (insertError) {
      console.error('🚨 ERROR: Transaction test insert failed:', insertError.message);
      return false;
    }
    
    console.log('🔍 DIAGNOSTIC: Transaction test insert completed');
    
    // Now check if we can find the record with our test ID
    // FIX: Use proper JSONB path syntax for filtering test_id in PostgreSQL
    const { data: checkData, error: checkError } = await supabaseClient
      .from('webhook_calls')
      .select('*')
      .contains('call_data', { test_id: testId })  // Use contains instead of filter
      .maybeSingle();
      
    if (checkError) {
      console.error('🚨 ERROR: Transaction test verification failed:', checkError.message);
      return false;
    }
    
    if (!checkData) {
      console.error('🚨 ERROR: Transaction test record not found after insertion - transaction may not be committing');
      
      // Try an alternative approach to query the record
      console.log('🔍 DIAGNOSTIC: Attempting alternative query method...');
      
      // Use eq with ->> operator for extracting text from a JSONB field
      const { data: altData, error: altError } = await supabaseClient
        .from('webhook_calls')
        .select('*')
        .order('received_at', { ascending: false })
        .limit(10);
        
      if (altError) {
        console.error('🚨 ERROR: Alternative query failed:', altError.message);
      } else if (altData && altData.length > 0) {
        console.log('🔍 DIAGNOSTIC: Found recent records, checking for our test ID...');
        
        // Manually filter to look for our test ID in the recent records
        const matchingRecord = altData.find((record: any) => {
          try {
            return record.call_data && 
                   record.call_data.test_id === testId;
          } catch (e) {
            console.error('🚨 ERROR: Error checking record:', e.message);
            return false;
          }
        });
        
        if (matchingRecord) {
          console.log('✅ SUCCESS: Found test record through alternative method:', matchingRecord.id);
          return true;
        } else {
          console.error('🚨 ERROR: Test record not found in recent records either');
        }
      }
      
      return false;
    }
    
    console.log('✅ SUCCESS: Transaction test record found with ID:', checkData.id);
    return true;
  } catch (error) {
    console.error('🚨 ERROR: Transaction behavior test failed:', error.message);
    console.error('Stack trace:', error.stack);
    return false;
  }
}
