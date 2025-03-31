
import { createSupabaseClient } from "../supabaseClient.ts";

/**
 * Validate basic webhook data format and fields
 */
export function validateWebhookData(webhookData: any): boolean {
  if (!webhookData) {
    console.error('🚨 ERROR: Webhook data is null or undefined');
    return false;
  }
  
  // Check for required fields with flexible structure
  const hasCallId = !!(webhookData.call_id || webhookData.c_id);
  const hasCheslinNumber = !!webhookData.to;
  const hasFromNumber = !!webhookData.from;
  
  console.log('📊 DIAGNOSTIC: Webhook validation results:', {
    hasCallId,
    hasCheslinNumber,
    hasFromNumber
  });
  
  // We're being very permissive to handle different webhook formats
  return hasCallId && (hasCheslinNumber || hasFromNumber);
}

/**
 * Validate database access and permissions
 */
export async function validateDatabaseAccess(supabase: any): Promise<boolean> {
  try {
    console.log('🔍 DIAGNOSTIC: Testing database access permissions...');
    
    // Test read/write access to webhook_calls
    const testId = crypto.randomUUID();
    const { data: insertData, error: insertError } = await supabase
      .from('webhook_calls')
      .insert({ 
        call_data: { test: true, id: testId },
        processed: false
      })
      .select();
      
    if (insertError) {
      console.error('🚨 ERROR: Cannot write to webhook_calls table:', insertError.message);
      return false;
    }
    
    console.log('✅ SUCCESS: Successfully inserted test record to webhook_calls');
    
    // Test read/write access to calls
    const { data: callInsertData, error: callInsertError } = await supabase
      .from('calls')
      .insert({
        call_id: `test-${testId}`,
        from_number: '+1234567890',
        cheslin_phone_number: '+0987654321',
        call_length: 1,
        created_at: new Date().toISOString()
      })
      .select();
      
    if (callInsertError) {
      console.error('🚨 ERROR: Cannot write to calls table:', callInsertError.message);
      return false;
    }
    
    console.log('✅ SUCCESS: Successfully inserted test record to calls table');
    
    // Clean up test records
    if (insertData && insertData.length > 0) {
      await supabase
        .from('webhook_calls')
        .delete()
        .eq('id', insertData[0].id);
    }
    
    if (callInsertData && callInsertData.length > 0) {
      await supabase
        .from('calls')
        .delete()
        .eq('id', callInsertData[0].id);
    }
    
    console.log('✅ SUCCESS: Database access validation passed');
    return true;
  } catch (error) {
    console.error('🚨 ERROR: Database access validation failed:', error.message);
    return false;
  }
}

/**
 * Test transaction behavior by inserting and verifying a test record
 */
export async function testTransactionBehavior(supabase: any): Promise<boolean> {
  try {
    console.log('🔍 DIAGNOSTIC: Testing transaction behavior...');
    
    // Use a string for test ID to avoid any JSON serialization issues
    const testId = crypto.randomUUID();
    console.log('🔍 DIAGNOSTIC: Test ID:', testId);
    
    // Create an extremely simple test payload with a plain string identifier
    // Avoid nested objects and complex structures that might cause serialization issues
    const testPayload = {
      call_data: { 
        test_marker: testId,
        timestamp: new Date().toISOString()
      },
      processed: false
    };
    
    // Insert a test record
    console.log('🔍 DIAGNOSTIC: Executing test insert...');
    const { data: insertData, error: insertError } = await supabase
      .from('webhook_calls')
      .insert(testPayload)
      .select();
    
    if (insertError) {
      console.error('🚨 ERROR: Transaction test insert failed:', insertError.message);
      return false;
    }
    
    if (!insertData || insertData.length === 0 || !insertData[0].id) {
      console.error('🚨 ERROR: Transaction test insert returned no ID');
      return false;
    }
    
    const newRecordId = insertData[0].id;
    console.log('✅ SUCCESS: Test record inserted with ID:', newRecordId);
    
    // Basic verification - just check if the record exists by ID
    console.log('🔍 DIAGNOSTIC: Verifying inserted record by ID...');
    const { data: verifyData, error: verifyError } = await supabase
      .from('webhook_calls')
      .select('*')
      .eq('id', newRecordId)
      .single();
    
    if (verifyError) {
      console.error('🚨 ERROR: Record verification failed:', verifyError.message);
      return false;
    }
    
    if (!verifyData) {
      console.error('🚨 ERROR: Could not find record with ID:', newRecordId);
      return false;
    }
    
    console.log('✅ SUCCESS: Record verified by ID check');
    
    // Clean up the test record
    const { error: deleteError } = await supabase
      .from('webhook_calls')
      .delete()
      .eq('id', newRecordId);
      
    if (deleteError) {
      console.warn('⚠️ WARNING: Could not delete test record:', deleteError.message);
    } else {
      console.log('✅ SUCCESS: Test record deleted successfully');
    }
    
    console.log('✅ SUCCESS: Transaction test passed');
    return true;
  } catch (error) {
    console.error('🚨 ERROR: Transaction test failed:', error.message);
    console.error('🚨 ERROR STACK:', error.stack);
    return false;
  }
}

/**
 * Test the database function specifically to ensure it works correctly
 */
export async function testDatabaseFunction(supabase: any): Promise<boolean> {
  try {
    console.log('🔍 DIAGNOSTIC: Testing process_webhook database function directly...');
    
    // Create a simple test payload
    const testId = crypto.randomUUID();
    const testPayload = {
      call_id: testId,
      to: "+1234567890",
      from: "+0987654321",
      created_at: new Date().toISOString(),
      call_length: 1.5
    };
    
    // Test the process_webhook function directly
    console.log('🔍 DIAGNOSTIC: Calling process_webhook function with test payload...');
    console.log('📊 TEST PAYLOAD:', JSON.stringify(testPayload));
    
    const { data, error } = await supabase.rpc(
      'process_webhook',
      { webhook_data: testPayload }
    );
    
    if (error) {
      console.error('🚨 ERROR: process_webhook function call failed:', error.message);
      console.error('🔬 ERROR DETAILS:', JSON.stringify(error));
      return false;
    }
    
    if (!data) {
      console.error('🚨 ERROR: process_webhook function returned no data');
      return false;
    }
    
    console.log('✅ SUCCESS: process_webhook function call successful:', JSON.stringify(data));
    
    // Verify the records exist
    if (data.webhook_id) {
      const { data: webhookData, error: webhookError } = await supabase
        .from('webhook_calls')
        .select('*')
        .eq('id', data.webhook_id)
        .single();
        
      if (webhookError) {
        console.error('⚠️ WARNING: Could not verify webhook record:', webhookError.message);
      } else if (webhookData) {
        console.log('✅ VERIFICATION: Webhook record exists:', webhookData.id);
      }
    }
    
    if (data.call_record_id) {
      const { data: callData, error: callError } = await supabase
        .from('calls')
        .select('*')
        .eq('id', data.call_record_id)
        .single();
        
      if (callError) {
        console.error('⚠️ WARNING: Could not verify call record:', callError.message);
      } else if (callData) {
        console.log('✅ VERIFICATION: Call record exists:', callData.id);
        
        // Clean up the test record if verification succeeded
        const { error: deleteError } = await supabase
          .from('calls')
          .delete()
          .eq('id', callData.id);
          
        if (deleteError) {
          console.warn('⚠️ WARNING: Could not delete test call record:', deleteError.message);
        } else {
          console.log('✅ SUCCESS: Test call record deleted successfully');
        }
      }
    }
    
    return true;
  } catch (error) {
    console.error('🚨 ERROR: Database function test failed:', error.message);
    console.error('🚨 ERROR STACK:', error.stack);
    return false;
  }
}
