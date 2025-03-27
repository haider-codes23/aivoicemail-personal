
import { validateWebhookData } from "../utils/validators/webhookDataValidator.ts";

/**
 * Service for validating webhook data
 */
export function validateIncomingWebhook(webhookData: any): boolean {
  console.log('🔍 DIAGNOSTIC: Validating webhook data...');
  
  if (!validateWebhookData(webhookData)) {
    console.error('🚨 ERROR: Validation failed: Invalid webhook data structure');
    throw new Error('Invalid webhook data');
  }
  console.log('✅ SUCCESS: Webhook data validation passed');
  return true;
}

/**
 * Log detailed information about the incoming webhook
 */
export function logWebhookDetails(webhookData: any): void {
  console.log('🔍 DETAILED WEBHOOK: Starting processing of webhook with data structure:');
  console.log('📊 KEYS PRESENT:', Object.keys(webhookData));
  
  // Log a safe sample of the data (avoid logging sensitive information)
  const safeSample = {
    has_call_id: !!webhookData.call_id,
    call_id_value: webhookData.call_id || 'missing',
    has_cheslin_number: !!webhookData.to,
    cheslin_number: webhookData.to || 'missing',
    has_from_number: !!webhookData.from,
    from_number: webhookData.from || 'missing',
    has_timestamp: !!webhookData.created_at || !!webhookData.timestamp,
    has_variables: !!webhookData.variables,
    webhook_type: webhookData.type || 'unknown',
  };
  console.log('📊 SAMPLE DATA:', JSON.stringify(safeSample));
}
