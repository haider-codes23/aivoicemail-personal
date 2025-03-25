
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
