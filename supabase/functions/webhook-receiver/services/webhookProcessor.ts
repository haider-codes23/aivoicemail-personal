
import { extractCallData } from "../utils/extractors/callDataExtractor.ts";
import { validateCallData, logCallData } from "./callDataValidator.ts";
import { createCallViaRPC } from "./callRPC.ts";
import { createCallDirectly } from "./callDirectInsert.ts";
import { storeWebhookCall, markWebhookAsProcessed } from "./webhookService.ts";
import { validateWebhookData } from "../utils/validators/webhookDataValidator.ts";

/**
 * Core webhook processing logic, extracted from the controller
 */
export async function processWebhookData(webhookData: any) {
  // CRITICAL FIX: Ensure webhook storage completes correctly before proceeding
  let webhookCall;
  try {
    console.log('🔍 DIAGNOSTIC: Attempting to store raw webhook data...');
    webhookCall = await storeWebhookCall(webhookData);
    
    // Check if webhookCall is null or undefined
    if (!webhookCall) {
      console.error('🚨 ERROR: storeWebhookCall returned null or undefined');
      throw new Error('Failed to store webhook data: No record returned');
    }
    
    // Check if the webhookCall is actually an array (common Supabase response format)
    if (Array.isArray(webhookCall)) {
      console.log('🔍 DIAGNOSTIC: webhookCall is an array, extracting first item');
      if (webhookCall.length === 0) {
        console.error('🚨 ERROR: storeWebhookCall returned empty array');
        throw new Error('Failed to store webhook data: Empty array returned');
      }
      webhookCall = webhookCall[0];
    }
    
    if (!webhookCall.id) {
      console.error('🚨 ERROR: storeWebhookCall returned record without id:', JSON.stringify(webhookCall));
      throw new Error('Failed to store webhook data: No ID in returned record');
    }
    
    console.log('✅ SUCCESS: Raw webhook data stored with ID:', webhookCall.id);
  } catch (webhookStoreError) {
    console.error('🚨 CRITICAL ERROR: Failed to store webhook data:', webhookStoreError);
    console.error('Stack trace:', webhookStoreError.stack);
    throw new Error(`Failed to store webhook data: ${webhookStoreError.message}`);
  }

  // Process the webhook data
  // Validate the webhook data
  console.log('🔍 DIAGNOSTIC: Validating webhook data...');
  if (!validateWebhookData(webhookData)) {
    console.error('🚨 ERROR: Validation failed: Invalid webhook data structure');
    throw new Error('Invalid webhook data');
  }
  console.log('✅ SUCCESS: Webhook data validation passed');

  // Extract call data from webhook
  console.log('🔍 DIAGNOSTIC: Extracting call data from webhook...');
  const callData = extractCallData(webhookData);
  console.log('✅ SUCCESS: Call data extracted with call_id:', callData.call_id);
  
  // Additional call data validation
  if (!validateCallData(callData)) {
    console.error('🚨 ERROR: Call data validation failed');
    throw new Error('Invalid call data after extraction');
  }
  
  // Log call data for debugging
  logCallData(callData);

  // First attempt: Use RPC for insertion
  let callRecordCreated = false;
  let callRecord = null;
  
  try {
    console.log('🔍 DIAGNOSTIC: Attempting to create call record via RPC...');
    callRecord = await createCallViaRPC(callData);
    
    if (callRecord) {
      console.log('✅ SUCCESS: Call record created via RPC with result:', JSON.stringify(callRecord));
      callRecordCreated = true;
    } else {
      console.warn('⚠️ WARNING: RPC call returned null/undefined result');
      console.log('🔍 DIAGNOSTIC: Full callData for debugging:', JSON.stringify(callData));
    }
  } catch (rpcError) {
    console.error('🚨 ERROR: RPC call failed:', rpcError.message);
    console.error('🚨 ERROR: RPC error details:', typeof rpcError, rpcError.code);
    console.error('Stack trace:', rpcError.stack);
    
    // Second attempt: Use direct insertion if RPC failed
    console.warn('⚠️ WARNING: Falling back to direct insertion');
    try {
      console.log('🔍 DIAGNOSTIC: Attempting direct insertion into calls table...');
      callRecord = await createCallDirectly(callData);
      
      if (callRecord) {
        console.log('✅ SUCCESS: Call record created via direct insertion:', JSON.stringify(callRecord));
        callRecordCreated = true;
      } else {
        console.warn('⚠️ WARNING: Direct insert returned null/undefined');
        console.log('🔍 DIAGNOSTIC: Full callData for debugging:', JSON.stringify(callData));
      }
    } catch (directInsertError) {
      console.error('🚨 ERROR: Direct insert failed:', directInsertError.message);
      console.error('🚨 ERROR: Direct insert error details:', typeof directInsertError, directInsertError.code);
      console.error('Stack trace:', directInsertError.stack);
      
      // Log the full callData to help debugging
      console.log('📊 DATA DUMP: Full callData that failed to insert:', JSON.stringify(callData));
      
      throw new Error(`Both RPC and direct insert failed. Last error: ${directInsertError.message}`);
    }
  }

  if (!callRecordCreated) {
    console.error('🚨 ERROR: Call record creation failed without throwing an exception');
    console.log('📊 DATA DUMP: Full callData that failed to insert:', JSON.stringify(callData));
    throw new Error('Failed to create call record');
  }

  // Mark webhook call as processed - CRITICAL FIX: Add extensive null checking and array handling
  try {
    if (webhookCall) {
      // Support both array response and direct object response formats
      const webhookId = webhookCall.id;
      
      if (webhookId) {
        console.log('🔍 DIAGNOSTIC: Marking webhook call as processed, ID:', webhookId);
        await markWebhookAsProcessed(webhookId);
        console.log('✅ SUCCESS: Webhook marked as processed');
      } else {
        console.warn('⚠️ WARNING: Cannot mark webhook as processed: webhookCall.id is null');
        console.log('🔍 DIAGNOSTIC: webhookCall value:', JSON.stringify(webhookCall));
      }
    } else {
      console.warn('⚠️ WARNING: Cannot mark webhook as processed: webhookCall is null');
      // Important: This should not happen if the earlier validation passed!
    }
  } catch (markError) {
    console.error('⚠️ WARNING: Failed to mark webhook as processed:', markError.message);
    console.error('Stack trace:', markError.stack);
    // Continue even if marking fails
  }

  console.log('✅ SUCCESS: Webhook processing completed successfully');
  return { success: true };
}
