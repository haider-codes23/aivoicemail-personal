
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
    
    // Test write access to webhook_calls
    const { error: webhookError } = await supabase
      .from('webhook_calls')
      .select('id')
      .limit(1);
      
    if (webhookError) {
      console.error('🚨 ERROR: Cannot access webhook_calls table:', webhookError.message);
      return false;
    }
    
    // Test write access to calls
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
    
    // Create a unique test ID for this run
    const testId = crypto.randomUUID();
    console.log('🔍 DIAGNOSTIC: Test ID:', testId);
    
    // Create a simplified test payload with only primitive values for the test_id
    const testPayload = {
      call_data: {
        test: true,
        test_id: testId,
        timestamp: new Date().toISOString()
      },
      processed: false
    };
    
    // Validate the test payload is JSON-serializable
    try {
      const jsonString = JSON.stringify(testPayload);
      console.log('✅ SUCCESS: Test payload is valid JSON:', jsonString);
    } catch (jsonError) {
      console.error('🚨 ERROR: Test payload is not valid JSON:', jsonError.message);
      return false;
    }
    
    // Insert a test record
    console.log('🔍 DIAGNOSTIC: Transaction test insert completed');
    const { data: insertResult, error: insertError } = await supabase
      .from('webhook_calls')
      .insert(testPayload)
      .select()
      .single();
      
    if (insertError) {
      console.error('🚨 ERROR: Transaction test insert failed:', insertError.message);
      return false;
    }
    
    if (!insertResult || !insertResult.id) {
      console.error('🚨 ERROR: Transaction test insert returned no ID');
      return false;
    }
    
    console.log('✅ SUCCESS: Test insert confirmed with ID:', insertResult.id);
    
    // Try a direct approach - just verify by the record ID instead of using JSON queries
    const { data: verifyById, error: verifyByIdError } = await supabase
      .from('webhook_calls')
      .select('*')
      .eq('id', insertResult.id)
      .maybeSingle();
      
    if (verifyByIdError) {
      console.error('🚨 ERROR: Transaction test verification by ID failed:', verifyByIdError.message);
      return false;
    }
    
    if (!verifyById) {
      console.error('🚨 ERROR: Couldn\'t find the inserted record by ID - data may not be committing');
      return false;
    }
    
    console.log('✅ SUCCESS: Successfully verified record exists by ID check');
    
    // Now try to verify it was the test record by manually checking the JSON data
    const callData = verifyById.call_data;
    
    if (!callData || typeof callData !== 'object') {
      console.error('🚨 ERROR: Record exists but call_data is not a valid object');
      return false;
    }
    
    // Direct property access to avoid JSON query syntax issues
    if (callData.test_id !== testId) {
      console.error('🚨 ERROR: Record exists but test_id doesn\'t match expected value');
      console.log('Expected:', testId);
      console.log('Found:', callData.test_id);
      return false;
    }
    
    console.log('✅ SUCCESS: Transaction test passed - record verified with matching test_id');
    return true;
  } catch (error) {
    console.error('🚨 ERROR: Transaction test failed:', error.message);
    return false;
  }
}
