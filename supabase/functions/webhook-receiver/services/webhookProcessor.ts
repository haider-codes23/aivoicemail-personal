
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
    // STEP 1: Log the incoming webhook data structure in detail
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

    // STEP 2: Validate the webhook data with additional checks
    console.log('🔍 DIAGNOSTIC: Validating webhook data...');
    
    if (!validateWebhookData(webhookData)) {
      console.error('🚨 ERROR: Validation failed: Invalid webhook data structure');
      throw new Error('Invalid webhook data');
    }
    console.log('✅ SUCCESS: Webhook data validation passed');

    // STEP 3: Store the webhook data with improved error handling
    console.log('🔍 DIAGNOSTIC: Storing raw webhook data...');
    let webhookRecord;
    try {
      // Add transaction logging before the operation
      console.log('🔍 TRANSACTION: About to store webhook call in database');
      
      webhookRecord = await storeWebhookCall(webhookData);
      
      if (!webhookRecord) {
        console.error('🚨 ERROR: storeWebhookCall returned null or undefined');
        throw new Error('Failed to store webhook: No data returned from operation');
      }
      
      if (!webhookRecord.id) {
        console.error('🚨 ERROR: storeWebhookCall returned object without ID:', JSON.stringify(webhookRecord));
        throw new Error('Failed to store webhook: No ID returned');
      }
      
      console.log('✅ SUCCESS: Raw webhook data stored with ID:', webhookRecord.id);
      console.log('📊 WEBHOOK RECORD:', JSON.stringify({
        id: webhookRecord.id,
        received_at: webhookRecord.received_at,
        processed: webhookRecord.processed
      }));
    } catch (error) {
      console.error('🚨 CRITICAL ERROR: Failed to store webhook data:', error.message);
      console.error('Stack trace:', error.stack);
      
      // Additional diagnostic logging
      console.error('🔬 DEEP DIAGNOSIS: Webhook storage failed with error type:', error.constructor.name);
      if (error.response) {
        console.error('🔬 DEEP DIAGNOSIS: Error response:', JSON.stringify(error.response));
      }
      
      throw new Error(`Failed to store webhook data: ${error.message}`);
    }

    // STEP 4: Extract and validate call data with improved error checking
    console.log('🔍 DIAGNOSTIC: Extracting call data from webhook...');
    let callData;
    try {
      callData = extractCallData(webhookData);
      if (!callData) {
        throw new Error('Call data extraction returned null or undefined');
      }
      
      // Log the extracted data for debugging
      console.log('📊 EXTRACTED CALL DATA:', JSON.stringify({
        call_id: callData.call_id,
        cheslin_phone_number: callData.cheslin_phone_number,
        from_number: callData.from_number,
        call_length: callData.call_length,
        created_at: callData.created_at,
        has_transcript: !!callData.transcript,
        has_summary: !!callData.summary,
        has_variables: !!callData.variables,
        has_metadata: !!callData.metadata,
        reservation_success: callData.reservation_success
      }));
      
      console.log('✅ SUCCESS: Call data extracted with call_id:', callData.call_id);
    } catch (extractError) {
      console.error('🚨 ERROR: Failed to extract call data:', extractError.message);
      throw new Error(`Call data extraction failed: ${extractError.message}`);
    }
    
    if (!validateCallData(callData)) {
      console.error('🚨 ERROR: Call data validation failed');
      console.error('📊 INVALID CALL DATA:', JSON.stringify(callData));
      throw new Error('Invalid call data after extraction');
    }
    
    // Log call data for debugging
    logCallData(callData);

    // STEP 5: Create call record with proper fallback strategy and enhanced diagnostics
    console.log('🔍 DIAGNOSTIC: Creating call record...');
    let callRecord = null;
    
    // First attempt: RPC with improved error capture
    try {
      console.log('🔍 DIAGNOSTIC: Attempting to create call record via RPC...');
      console.log('📊 RPC ATTEMPT TIME:', new Date().toISOString());
      
      callRecord = await createCallViaRPC(callData);
      
      console.log('📊 RPC RESULT:', callRecord ? 'Success' : 'Failed without exception');
      
      if (callRecord) {
        console.log('✅ SUCCESS: Call record created via RPC with ID:', callRecord.id);
      } else {
        console.warn('⚠️ WARNING: RPC call returned no result, falling back to direct insert');
      }
    } catch (rpcError) {
      // Enhanced error logging
      console.error('🚨 ERROR: RPC call failed:', rpcError.message);
      console.error('🔬 RPC ERROR TYPE:', rpcError.constructor.name);
      console.error('🔬 RPC ERROR STACK:', rpcError.stack);
      
      if (rpcError.response) {
        console.error('🔬 RPC ERROR RESPONSE:', JSON.stringify(rpcError.response));
      }
      
      console.warn('⚠️ WARNING: Falling back to direct insertion');
    }
    
    // Second attempt: Direct insertion with improved error diagnostics
    if (!callRecord) {
      try {
        console.log('🔍 DIAGNOSTIC: Attempting direct insertion into calls table...');
        console.log('📊 DIRECT INSERT ATTEMPT TIME:', new Date().toISOString());
        
        callRecord = await createCallDirectly(callData);
        
        console.log('📊 DIRECT INSERT RESULT:', callRecord ? 'Success' : 'Failed without exception');
        
        if (callRecord) {
          console.log('✅ SUCCESS: Call record created via direct insertion with ID:', callRecord.id);
        } else {
          console.error('🚨 ERROR: Direct insert returned no result but didn\'t throw');
          throw new Error('Direct insert returned no result');
        }
      } catch (directError) {
        console.error('🚨 ERROR: Direct insert failed:', directError.message);
        console.error('🔬 DIRECT INSERT ERROR TYPE:', directError.constructor.name);
        console.error('🔬 DIRECT INSERT ERROR STACK:', directError.stack);
        
        if (directError.response) {
          console.error('🔬 DIRECT INSERT ERROR RESPONSE:', JSON.stringify(directError.response));
        }
        
        throw new Error(`Call record creation failed: ${directError.message}`);
      }
    }

    // Final verification with additional checks
    if (!callRecord) {
      console.error('🚨 ERROR: Call record creation failed without exception');
      throw new Error('Failed to create call record');
    }

    // Log successful record creation with details
    console.log('📊 CREATED CALL RECORD:', JSON.stringify({
      id: callRecord.id,
      call_id: callRecord.call_id,
      created_at: callRecord.created_at,
      success: true
    }));

    // STEP 6: Mark webhook as processed with additional error handling
    try {
      console.log('🔍 DIAGNOSTIC: Marking webhook as processed, ID:', webhookRecord.id);
      const markResult = await markWebhookAsProcessed(webhookRecord.id);
      console.log('✅ SUCCESS: Webhook marked as processed with result:', JSON.stringify(markResult || {}));
    } catch (markError) {
      // Log but don't fail the overall process
      console.warn('⚠️ WARNING: Failed to mark webhook as processed:', markError.message);
      console.warn('⚠️ WARNING: This is non-critical, proceeding with success response');
    }

    console.log('✅ SUCCESS: Webhook processing completed successfully');
    return { success: true, callRecord };
  } catch (error) {
    console.error('🚨 CRITICAL ERROR: Webhook processing failed:', error.message);
    console.error('Stack trace:', error.stack);
    console.error('Error type:', error.constructor.name);
    
    throw error;
  }
}
