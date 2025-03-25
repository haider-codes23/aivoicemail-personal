
import { extractCallData } from "../utils/extractors/callDataExtractor.ts";
import { validateCallData, logCallData } from "./callDataValidator.ts";
import { createCallViaRPC } from "./callRPC.ts";
import { createCallDirectly } from "./callDirectInsert.ts";
import { storeWebhookCall, markWebhookAsProcessed } from "./webhookService.ts";
import { validateWebhookData } from "../utils/validators/webhookDataValidator.ts";

/**
 * Core webhook processing logic with improved error handling and flow
 */
export async function processWebhookData(webhookData: any) {
  try {
    // STEP 1: Validate the webhook data first
    console.log('🔍 DIAGNOSTIC: Validating webhook data...');
    console.log('📊 DATA: Raw webhook data structure:', JSON.stringify(Object.keys(webhookData)));
    
    if (!validateWebhookData(webhookData)) {
      console.error('🚨 ERROR: Validation failed: Invalid webhook data structure');
      throw new Error('Invalid webhook data');
    }
    console.log('✅ SUCCESS: Webhook data validation passed');

    // STEP 2: Store the webhook data
    console.log('🔍 DIAGNOSTIC: Storing raw webhook data...');
    let webhookRecord;
    try {
      webhookRecord = await storeWebhookCall(webhookData);
      if (!webhookRecord?.id) {
        throw new Error('Failed to store webhook: No ID returned');
      }
      console.log('✅ SUCCESS: Raw webhook data stored with ID:', webhookRecord.id);
    } catch (error) {
      console.error('🚨 CRITICAL ERROR: Failed to store webhook data:', error.message);
      throw new Error(`Failed to store webhook data: ${error.message}`);
    }

    // STEP 3: Extract and validate call data
    console.log('🔍 DIAGNOSTIC: Extracting call data from webhook...');
    const callData = extractCallData(webhookData);
    console.log('✅ SUCCESS: Call data extracted with call_id:', callData.call_id);
    
    if (!validateCallData(callData)) {
      console.error('🚨 ERROR: Call data validation failed');
      throw new Error('Invalid call data after extraction');
    }
    
    // Log call data for debugging
    logCallData(callData);

    // STEP 4: Create call record with proper fallback strategy
    console.log('🔍 DIAGNOSTIC: Creating call record...');
    let callRecord = null;
    
    // First attempt: RPC
    try {
      console.log('🔍 DIAGNOSTIC: Attempting to create call record via RPC...');
      callRecord = await createCallViaRPC(callData);
      
      if (callRecord) {
        console.log('✅ SUCCESS: Call record created via RPC');
      } else {
        console.warn('⚠️ WARNING: RPC call returned no result, falling back to direct insert');
      }
    } catch (rpcError) {
      // Log error but continue to fallback
      console.error('🚨 ERROR: RPC call failed:', rpcError.message);
      console.warn('⚠️ WARNING: Falling back to direct insertion');
    }
    
    // Second attempt: Direct insertion (if needed)
    if (!callRecord) {
      try {
        console.log('🔍 DIAGNOSTIC: Attempting direct insertion into calls table...');
        callRecord = await createCallDirectly(callData);
        
        if (callRecord) {
          console.log('✅ SUCCESS: Call record created via direct insertion');
        } else {
          throw new Error('Direct insert returned no result');
        }
      } catch (directError) {
        console.error('🚨 ERROR: Direct insert failed:', directError.message);
        throw new Error(`Call record creation failed: ${directError.message}`);
      }
    }

    // Final verification
    if (!callRecord) {
      console.error('🚨 ERROR: Call record creation failed without exception');
      throw new Error('Failed to create call record');
    }

    // STEP 5: Mark webhook as processed
    try {
      console.log('🔍 DIAGNOSTIC: Marking webhook as processed, ID:', webhookRecord.id);
      await markWebhookAsProcessed(webhookRecord.id);
      console.log('✅ SUCCESS: Webhook marked as processed');
    } catch (markError) {
      // Log but don't fail the overall process
      console.warn('⚠️ WARNING: Failed to mark webhook as processed:', markError.message);
    }

    console.log('✅ SUCCESS: Webhook processing completed successfully');
    return { success: true, callRecord };
  } catch (error) {
    console.error('🚨 CRITICAL ERROR: Webhook processing failed:', error.message);
    console.error('Stack trace:', error.stack);
    throw error;
  }
}
