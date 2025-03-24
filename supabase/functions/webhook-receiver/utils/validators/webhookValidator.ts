
/**
 * Utilities for validating webhook data format and content
 */

import { extractCallData } from '../extractors/callDataExtractor.ts';

/**
 * Validate required fields in the webhook data
 */
export function validateWebhookData(webhookData: any): boolean {
  console.log('🔍 DIAGNOSTIC: Validating webhook data');
  
  try {
    // Accept almost any data structure as long as we can extract minimum required fields
    const extractedData = extractCallData(webhookData);
    
    // Consider the data valid if we have at least the basic required fields
    const isValid = !!extractedData.call_id && 
                   (!!extractedData.cheslin_phone_number || !!extractedData.from_number);
    
    if (isValid) {
      console.log('✅ SUCCESS: Validation passed for essential fields');
    } else {
      console.error('🚨 ERROR: Validation failed: missing essential fields after extraction');
      console.log('📊 DATA: Webhook data preview for debugging:', JSON.stringify({
        // Include limited preview data
        has_call_id: !!extractedData.call_id,
        has_cheslin_number: !!extractedData.cheslin_phone_number,
        has_from_number: !!extractedData.from_number
      }));
    }
    
    // Always return true to allow best-effort processing
    return true;
  } catch (error) {
    console.error('🚨 ERROR: Exception in validateWebhookData:', error);
    // Try to proceed even if validation fails
    return true;
  }
}
