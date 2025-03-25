
/**
 * Dedicated validation utilities for webhook data
 */

// Validate the webhook data structure with enhanced diagnostics
export function validateWebhookData(webhookData: any): boolean {
  console.log('🔍 DIAGNOSTIC [validateWebhookData]: Starting webhook data validation');
  
  if (!webhookData) {
    console.error('🚨 ERROR: Webhook data is null or undefined');
    return false;
  }

  // Check if it has basic structure we expect
  if (typeof webhookData !== 'object') {
    console.error('🚨 ERROR: Webhook data is not an object:', typeof webhookData);
    return false;
  }

  // Log the webhook structure for debugging
  console.log('📊 WEBHOOK STRUCTURE:', JSON.stringify({
    type: typeof webhookData,
    isArray: Array.isArray(webhookData),
    keys: Object.keys(webhookData),
    hasCallId: !!webhookData.call_id,
    hasC_id: !!webhookData.c_id, // Alternative call ID field sometimes used
    hasFrom: !!webhookData.from,
    hasTo: !!webhookData.to
  }));

  // Enhanced validation - accept multiple possible call ID fields
  let hasValidCallId = false;
  
  // Check for call_id which should be present in all valid webhook data
  if (webhookData.call_id) {
    console.log('✅ SUCCESS: Found call_id:', webhookData.call_id);
    hasValidCallId = true;
  }
  // Check alternative fields that might contain call ID
  else if (webhookData.c_id) {
    console.log('✅ SUCCESS: Found c_id (alternative call ID):', webhookData.c_id);
    hasValidCallId = true;
  }
  else if (webhookData.id) {
    console.log('✅ SUCCESS: Found id (alternative call ID):', webhookData.id);
    hasValidCallId = true;
  }
  else if (webhookData.callID) {
    console.log('✅ SUCCESS: Found callID (alternative call ID):', webhookData.callID);
    hasValidCallId = true;
  }
  else if (webhookData.variables?.call_id) {
    console.log('✅ SUCCESS: Found variables.call_id (nested call ID):', webhookData.variables.call_id);
    hasValidCallId = true;
  }
  else if (webhookData.variables?.callID) {
    console.log('✅ SUCCESS: Found variables.callID (nested call ID):', webhookData.variables.callID);
    hasValidCallId = true;
  }
  
  if (!hasValidCallId) {
    console.error('🚨 ERROR: Webhook data missing any valid call ID field');
    console.log('🔍 DIAGNOSTIC: Webhook data keys:', Object.keys(webhookData));
    return false;
  }

  // Check for minimum required fields to process this as a call
  const hasPhoneFields = !!webhookData.from || !!webhookData.from_number || 
                         !!webhookData.to || !!webhookData.cheslin_phone_number;
                       
  if (!hasPhoneFields) {
    console.warn('⚠️ WARNING: Webhook data missing phone number fields, but proceeding anyway');
  } else {
    console.log('✅ SUCCESS: Found required phone fields');
  }

  console.log('✅ SUCCESS: Webhook data passed validation');
  return true;
}

// Add a new function to validate database connection and permissions
export async function validateDatabaseAccess(supabaseClient: any): Promise<boolean> {
  console.log('🔍 DIAGNOSTIC: Validating database access permissions...');
  
  try {
    // Test basic database access with a simple select
    const { data: testData, error: testError } = await supabaseClient
      .from('webhook_calls')
      .select('id')
      .limit(1);
    
    if (testError) {
      console.error('🚨 ERROR: Database access test failed:', testError.message);
      console.error('🚨 ERROR CODE:', testError.code);
      console.error('🚨 ERROR DETAILS:', testError.details);
      return false;
    }
    
    // Test data insertion capability with a test record that we'll delete afterward
    const testPayload = {
      call_data: { test: true, timestamp: new Date().toISOString() },
      processed: false
    };
    
    console.log('🔍 DIAGNOSTIC: Testing database insertion capability...');
    console.log('🔍 DIAGNOSTIC: Test payload:', JSON.stringify(testPayload));
    
    const { data: insertData, error: insertError } = await supabaseClient
      .from('webhook_calls')
      .insert(testPayload)
      .select();
    
    if (insertError) {
      console.error('🚨 ERROR: Database insertion test failed:', insertError.message);
      console.error('🚨 ERROR CODE:', insertError.code);
      console.error('🚨 ERROR DETAILS:', insertError.details);
      return false;
    }
    
    // Clean up the test record if insertion succeeded
    if (insertData && insertData.length > 0) {
      const testId = insertData[0].id;
      console.log('🔍 DIAGNOSTIC: Test record inserted successfully, ID:', testId);
      
      // Delete the test record
      const { error: deleteError } = await supabaseClient
        .from('webhook_calls')
        .delete()
        .eq('id', testId);
      
      if (deleteError) {
        console.warn('⚠️ WARNING: Could not delete test record:', deleteError.message);
      } else {
        console.log('✅ SUCCESS: Test record deleted successfully');
      }
    } else {
      console.warn('⚠️ WARNING: Test record appears to have been inserted but no data returned');
    }
    
    console.log('✅ SUCCESS: Database access validation passed');
    return true;
  } catch (error) {
    console.error('🚨 CRITICAL ERROR: Database access validation failed with exception:', error.message);
    console.error('Stack trace:', error.stack);
    return false;
  }
}
