
/**
 * Validation utilities for webhook data
 */

// Basic validation of webhook data structure
export function validateWebhookData(webhookData: any): boolean {
  if (!webhookData) {
    console.error('🚨 ERROR: Webhook data is null or undefined');
    return false;
  }

  // Log the structure of the webhook data to help debug
  console.log('🔍 DIAGNOSTIC: Validating webhook with keys:', Object.keys(webhookData));
  
  // Check for required fields based on the example structure
  const hasCallId = !!webhookData.call_id || !!webhookData.c_id;
  const hasPhoneNumbers = !!webhookData.to || !!webhookData.from;
  const hasTimestamp = !!webhookData.created_at || !!webhookData.started_at || !!webhookData.timestamp;
  
  console.log('🔍 DIAGNOSTIC: Validation checks:', {
    hasCallId,
    hasPhoneNumbers,
    hasTimestamp
  });
  
  // All essential fields must be present
  return hasCallId && hasPhoneNumbers && hasTimestamp;
}

// Validate database access permissions
export async function validateDatabaseAccess(supabase: any): Promise<boolean> {
  try {
    console.log('🔍 DIAGNOSTIC: Testing database access permissions...');
    
    // Test access to webhook_calls table
    const { data: webhookData, error: webhookError } = await supabase
      .from('webhook_calls')
      .select('id')
      .limit(1);
    
    if (webhookError) {
      console.error('🚨 ERROR: Database access validation failed for webhook_calls:', webhookError.message);
      console.error('🚨 ERROR CODE:', webhookError.code);
      console.error('🚨 ERROR DETAILS:', webhookError.details || 'No details provided');
      return false;
    }
    
    // Test access to calls table
    const { data: callsData, error: callsError } = await supabase
      .from('calls')
      .select('id')
      .limit(1);
    
    if (callsError) {
      console.error('🚨 ERROR: Database access validation failed for calls:', callsError.message);
      console.error('🚨 ERROR CODE:', callsError.code);
      console.error('🚨 ERROR DETAILS:', callsError.details || 'No details provided');
      return false;
    }
    
    console.log('✅ SUCCESS: Database access validation passed');
    return true;
  } catch (error) {
    console.error('🚨 ERROR: Exception in validateDatabaseAccess:', error.message);
    console.error('Stack trace:', error.stack);
    return false;
  }
}

// Test explicit transaction behavior with a real insertion
export async function testTransactionBehavior(supabase: any): Promise<boolean> {
  try {
    console.log('🔍 DIAGNOSTIC: Testing transaction behavior...');
    
    // Generate a unique test ID for tracking
    const testId = crypto.randomUUID();
    console.log('🔍 DIAGNOSTIC: Test ID:', testId);
    
    // Create a properly formatted test payload
    const testPayload = {
      call_data: { 
        test: true, 
        test_id: testId, 
        timestamp: new Date().toISOString() 
      },
      processed: false
    };
    
    // Verify the payload is valid JSON
    try {
      JSON.stringify(testPayload);
      console.log('✅ SUCCESS: Test payload is valid JSON:', JSON.stringify(testPayload));
    } catch (jsonError) {
      console.error('🚨 ERROR: Test payload is not valid JSON:', jsonError.message);
      return false;
    }
    
    // Insert a test record
    const { data: insertData, error: insertError } = await supabase
      .from('webhook_calls')
      .insert(testPayload)
      .select();
    
    if (insertError) {
      console.error('🚨 ERROR: Transaction test insert failed:', insertError.message);
      console.error('🚨 ERROR CODE:', insertError.code);
      console.error('🚨 ERROR DETAILS:', insertError.details || 'No details provided');
      return false;
    }
    
    console.log('🔍 DIAGNOSTIC: Transaction test insert completed');
    
    if (!insertData || insertData.length === 0) {
      console.error('🚨 ERROR: Transaction test insert returned no data');
      
      // Try to query for recent inserts to see if it actually worked
      const { data: recentData, error: recentError } = await supabase
        .from('webhook_calls')
        .select('*')
        .order('received_at', { ascending: false })
        .limit(5);
        
      if (recentError) {
        console.error('🚨 ERROR: Failed to check recent inserts:', recentError.message);
      } else if (recentData && recentData.length > 0) {
        console.log('⚠️ WARNING: Found recent inserts despite not getting confirmation of test insert');
        console.log('📊 RECENT INSERTS:', JSON.stringify(recentData.map(d => ({ id: d.id, received_at: d.received_at }))));
      }
    } else {
      console.log('✅ SUCCESS: Test insert confirmed with ID:', insertData[0]?.id);
    }
    
    // Verify the test record was actually inserted by fetching it back
    // Using a simpler query approach that doesn't use the ->> JSON operator
    const { data: verifyData, error: verifyError } = await supabase
      .from('webhook_calls')
      .select('*')
      .eq('id', insertData?.[0]?.id || 'no-id')
      .maybeSingle();
    
    if (verifyError) {
      console.error('🚨 ERROR: Transaction verification failed:', verifyError.message);
      console.error('🚨 ERROR DETAILS:', verifyError.details || 'No details provided');
      return false;
    }
    
    if (!verifyData) {
      console.error('🚨 ERROR: Transaction verification failed: Test record not found');
      return false;
    }
    
    console.log('✅ SUCCESS: Transaction test record found with ID:', verifyData.id);
    return true;
  } catch (error) {
    console.error('🚨 ERROR: Exception in testTransactionBehavior:', error.message);
    console.error('Stack trace:', error.stack);
    return false;
  }
}
