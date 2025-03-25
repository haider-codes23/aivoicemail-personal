
/**
 * Main entry point for webhook parsing functionality
 * Consolidates functionality from specialized modules
 */

export { extractReservationSuccess } from './extractors/reservationExtractor.ts';
export { extractCallData } from './extractors/callDataExtractor.ts';
export { validateWebhookData } from './validators/webhookValidator.ts';
export { validateWebhookData as validateWebhookDataBasic } from './validators/webhookDataValidator.ts';

// Add a helper function to normalize webhook data responses
export function normalizeWebhookResponse(response: any): any {
  // Handle array responses (common from Supabase)
  if (Array.isArray(response)) {
    if (response.length === 0) {
      console.error('⚠️ WARNING: Empty array response');
      return null;
    }
    return response[0];
  }
  
  // Return the response as-is if it's not an array
  return response;
}
