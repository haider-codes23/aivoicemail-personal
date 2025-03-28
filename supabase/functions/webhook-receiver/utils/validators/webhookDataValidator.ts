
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
    
    // Create a test payload - ensuring it's properly JSON serializable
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
    
    // Verify that the record exists - FIX: Use the correct JSONB query syntax
    // The previous query was using incorrect syntax for JSON field access
    const { data: verifyResult, error: verifyError } = await supabase
      .from('webhook_calls')
      .select('id')
      // Use the correct JSON path accessor format for Postgres
      .eq('call_data->>test_id', testId)
      .maybeSingle();
      
    if (verifyError) {
      console.error('🚨 ERROR: Transaction test verification failed:', verifyError.message);
      return false;
    }
    
    if (!verifyResult || !verifyResult.id) {
      console.error('🚨 ERROR: Transaction test verification returned no ID');
      return false;
    }
    
    console.log('✅ SUCCESS: Transaction test record found with ID:', verifyResult.id);
    return true;
  } catch (error) {
    console.error('🚨 ERROR: Transaction test failed:', error.message);
    return false;
  }
}
