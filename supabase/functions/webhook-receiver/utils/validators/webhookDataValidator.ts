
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
      console.error('🚨 ERROR DETAILS:', webhookError.details);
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
      console.error('🚨 ERROR DETAILS:', callsError.details);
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
    
    // Insert a test record
    const { data: insertData, error: insertError } = await supabase
      .from('webhook_calls')
      .insert({
        call_data: { test: true, test_id: testId, timestamp: new Date().toISOString() },
        processed: false
      })
      .select();
    
    if (insertError) {
      console.error('🚨 ERROR: Transaction test insert failed:', insertError.message);
      console.error('🚨 ERROR CODE:', insertError.code);
      console.error('🚨 ERROR DETAILS:', insertError.details);
      return false;
    }
    
    console.log('🔍 DIAGNOSTIC: Transaction test insert completed');
    
    // Verify the test record was actually inserted by fetching it back
    const { data: verifyData, error: verifyError } = await supabase
      .from('webhook_calls')
      .select('*')
      .filter('call_data', 'cs', { test_id: testId });
    
    if (verifyError) {
      console.error('🚨 ERROR: Transaction verification failed:', verifyError.message);
      return false;
    }
    
    if (!verifyData || verifyData.length === 0) {
      console.error('🚨 ERROR: Transaction verification failed: Test record not found');
      return false;
    }
    
    console.log('✅ SUCCESS: Transaction test record found with ID:', verifyData[0].id);
    return true;
  } catch (error) {
    console.error('🚨 ERROR: Exception in testTransactionBehavior:', error.message);
    console.error('Stack trace:', error.stack);
    return false;
  }
}
