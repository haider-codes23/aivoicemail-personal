
/**
 * Dedicated validation utilities for webhook data
 */

// Validate the webhook data structure
export function validateWebhookData(webhookData: any): boolean {
  if (!webhookData) {
    console.error('🚨 ERROR: Webhook data is null or undefined');
    return false;
  }

  // Check if it has basic structure we expect
  if (typeof webhookData !== 'object') {
    console.error('🚨 ERROR: Webhook data is not an object:', typeof webhookData);
    return false;
  }

  // Basic validation - check for call_id which should be present in all valid webhook data
  if (!webhookData.call_id) {
    console.error('🚨 ERROR: Webhook data missing required field: call_id');
    console.log('🔍 DIAGNOSTIC: Webhook data keys:', Object.keys(webhookData));
    return false;
  }

  console.log('✅ SUCCESS: Webhook data passed validation');
  return true;
}
