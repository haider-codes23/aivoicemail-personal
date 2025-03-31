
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
    
    // Test read access to webhook_calls
    const { error: webhookError } = await supabase
      .from('webhook_calls')
      .select('id')
      .limit(1);
      
    if (webhookError) {
      console.error('🚨 ERROR: Cannot access webhook_calls table:', webhookError.message);
      return false;
    }
    
    // Test read access to calls
    const { error: callsError } = await supabase
      .from('calls')
      .select('id')
      .limit(1);
      
    if (callsError) {
      console.error('🚨 ERROR: Cannot access calls table:', callsError.message);
      return false;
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
    
    // Verify the test payload is JSON-serializable
    let jsonString;
    try {
      jsonString = JSON.stringify(testPayload);
      console.log('✅ SUCCESS: Test payload is valid JSON, length:', jsonString.length);
    } catch (jsonError) {
      console.error('🚨 ERROR: Test payload is not valid JSON:', jsonError.message);
      return false;
    }
    
    // Insert a test record
    console.log('🔍 DIAGNOSTIC: Executing test insert...');
    const { data: insertData, error: insertError } = await supabase
      .from('webhook_calls')
      .insert(testPayload)
      .select()
      .single();
    
    if (insertError) {
      console.error('🚨 ERROR: Transaction test insert failed:', insertError.message);
      return false;
    }
    
    if (!insertData || !insertData.id) {
      console.error('🚨 ERROR: Transaction test insert returned no ID');
      return false;
    }
    
    const newRecordId = insertData.id;
    console.log('✅ SUCCESS: Test record inserted with ID:', newRecordId);
    
    // Basic verification - just check if the record exists by ID
    // Avoid any JSON queries or complex selectors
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
    
    // Simple JavaScript verification of the test marker
    // No SQL JSON operations involved, just pure JavaScript
    const retrievedCallData = verifyData.call_data;
    
    if (!retrievedCallData) {
      console.error('🚨 ERROR: Retrieved record has no call_data');
      return false;
    }
    
    console.log('🔍 DIAGNOSTIC: Retrieved call_data type:', typeof retrievedCallData);
    console.log('🔍 DIAGNOSTIC: Retrieved call_data:', JSON.stringify(retrievedCallData).substring(0, 100));
    
    // Check if the test marker matches what we expect
    if (retrievedCallData.test_marker !== testId) {
      console.error('🚨 ERROR: Test marker mismatch. Expected:', testId, 'Got:', retrievedCallData.test_marker);
      return false;
    }
    
    console.log('✅ SUCCESS: Transaction test passed - data verified with correct test marker');
    return true;
  } catch (error) {
    console.error('🚨 ERROR: Transaction test failed:', error.message);
    console.error('🚨 ERROR STACK:', error.stack);
    return false;
  }
}

/**
 * Test the database function specifically to ensure it works correctly
 * This is now the primary focus - test the process_webhook function directly
 */
export async function testDatabaseFunction(supabase: any): Promise<boolean> {
  try {
    console.log('🔍 DIAGNOSTIC: Testing process_webhook database function directly...');
    
    // Create a simple test payload
    const testPayload = {
      call_id: crypto.randomUUID(),
      to: "+1234567890",
      from: "+0987654321",
      created_at: new Date().toISOString(),
      call_length: 1.5
    };
    
    // Test the process_webhook function directly
    console.log('🔍 DIAGNOSTIC: Calling process_webhook function...');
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
    
    // Also test validate_and_process_webhook as a fallback test
    console.log('🔍 DIAGNOSTIC: Testing validate_and_process_webhook function as backup...');
    const { data: validateData, error: validateError } = await supabase.rpc(
      'validate_and_process_webhook',
      { webhook_data: testPayload }
    );
    
    if (validateError) {
      console.warn('⚠️ WARNING: validate_and_process_webhook function failed, but process_webhook succeeded:', validateError.message);
      // Still return true since the primary function works
      return true;
    }
    
    console.log('✅ SUCCESS: Both database functions tested successfully');
    return true;
  } catch (error) {
    console.error('🚨 ERROR: Database function test failed:', error.message);
    console.error('🚨 ERROR STACK:', error.stack);
    return false;
  }
}
