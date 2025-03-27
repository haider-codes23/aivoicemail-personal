
import { extractCallData } from "../utils/extractors/callDataExtractor.ts";
import { validateCallData, logCallData } from "./callDataValidator.ts";
import { storeWebhookCall, markWebhookAsProcessed } from "./webhookService.ts";
import { validateIncomingWebhook, logWebhookDetails } from "./webhookValidationService.ts";
import { createCallRecord, verifyCallRecord } from "./callCreationService.ts";
import { createSupabaseClient } from "../utils/supabaseClient.ts";

/**
 * Process webhook data using the database function
 */
export async function processWebhookViaFunction(webhookData: any, supabaseClient: any = null) {
  try {
    // Log the webhook data for debugging
    logWebhookDetails(webhookData);
    
    // Get or create the Supabase client
    const supabase = supabaseClient || createSupabaseClient();
    
    console.log('🔍 DIAGNOSTIC: Calling database function to process webhook...');
    console.log('🔍 OPERATION TIMESTAMP [pre-db-function]:', new Date().toISOString());
    
    try {
      // First attempt direct insertion without RPC to avoid any transaction issues
      console.log('🔍 DIAGNOSTIC: Using direct insertion method instead of RPC...');
      
      // 1. Store webhook data first
      console.log('🔍 DIAGNOSTIC: Storing webhook data directly...');
      const { data: webhookResult, error: webhookError } = await supabase
        .from('webhook_calls')
        .insert({
          call_data: webhookData,
          processed: false
        })
        .select('id')
        .single();
      
      if (webhookError) {
        console.error('🚨 ERROR: Failed to store webhook data:', webhookError.message);
        throw new Error(`Webhook storage failed: ${webhookError.message}`);
      }
      
      if (!webhookResult || !webhookResult.id) {
        console.error('🚨 ERROR: Webhook insertion returned no ID');
        throw new Error('Webhook storage failed: No ID returned');
      }
      
      const webhookId = webhookResult.id;
      console.log('✅ SUCCESS: Raw webhook data stored with ID:', webhookId);
      
      // 2. Extract call data
      const extractedCallData = extractCallData(webhookData);
      console.log('✅ SUCCESS: Call data extracted');
      
      // 3. Create call record directly
      console.log('🔍 DIAGNOSTIC: Creating call record directly...');
      const { data: callResult, error: callError } = await supabase
        .from('calls')
        .insert({
          call_id: extractedCallData.call_id,
          cheslin_phone_number: extractedCallData.cheslin_phone_number,
          from_number: extractedCallData.from_number,
          call_length: extractedCallData.call_length,
          created_at: extractedCallData.created_at || new Date(),
          transcript: extractedCallData.transcript,
          summary: extractedCallData.summary,
          reservation_success: extractedCallData.reservation_success,
          variables: extractedCallData.variables,
          metadata: extractedCallData.metadata
        })
        .select('id')
        .single();
      
      if (callError) {
        console.error('🚨 ERROR: Failed to create call record:', callError.message);
        throw new Error(`Call creation failed: ${callError.message}`);
      }
      
      if (!callResult || !callResult.id) {
        console.error('🚨 ERROR: Call insertion returned no ID');
        throw new Error('Call creation failed: No ID returned');
      }
      
      const callRecordId = callResult.id;
      console.log('✅ SUCCESS: Call record created with ID:', callRecordId);
      
      // 4. Mark webhook as processed
      console.log('🔍 DIAGNOSTIC: Marking webhook as processed...');
      const { error: updateError } = await supabase
        .from('webhook_calls')
        .update({ processed: true })
        .eq('id', webhookId);
      
      if (updateError) {
        console.error('🚨 WARNING: Failed to mark webhook as processed:', updateError.message);
        // Continue despite this error as it's non-critical
      } else {
        console.log('✅ SUCCESS: Webhook marked as processed');
      }
      
      // Perform explicit verification of created records
      console.log('🔍 DIAGNOSTIC: Performing explicit verification of created records...');
      
      // Verify webhook record
      const { data: webhookVerify } = await supabase
        .from('webhook_calls')
        .select('id, processed')
        .eq('id', webhookId)
        .maybeSingle();
        
      if (webhookVerify) {
        console.log('✅ VERIFICATION: Webhook record exists:', JSON.stringify({
          id: webhookVerify.id,
          processed: webhookVerify.processed
        }));
      }
      
      // Verify call record
      const { data: callVerify } = await supabase
        .from('calls')
        .select('id, call_id')
        .eq('id', callRecordId)
        .maybeSingle();
        
      if (callVerify) {
        console.log('✅ VERIFICATION: Call record exists:', JSON.stringify({
          id: callVerify.id,
          call_id: callVerify.call_id
        }));
      }
      
      console.log('🔍 OPERATION TIMESTAMP [post-processing]:', new Date().toISOString());
      
      return {
        success: true,
        webhook_id: webhookId,
        call_record_id: callRecordId
      };
      
    } catch (directError) {
      console.error('🚨 ERROR: Direct method failed:', directError.message);
      console.error('Stack trace:', directError.stack);
      
      // Fall back to RPC method as a last resort
      console.log('🔍 DIAGNOSTIC: Falling back to RPC method...');
      
      // Ensure webhookData is properly JSON serializable
      let cleanWebhookData;
      try {
        // Test serialization first to catch any circular references
        const serialized = JSON.stringify(webhookData);
        cleanWebhookData = JSON.parse(serialized);
      } catch (jsonError) {
        console.error('🚨 ERROR: Webhook data contains non-serializable content:', jsonError.message);
        // Create a sanitized version with basic information
        cleanWebhookData = {
          call_id: webhookData.call_id || webhookData.c_id,
          to: webhookData.to,
          from: webhookData.from,
          created_at: webhookData.created_at || webhookData.timestamp || new Date().toISOString(),
          sanitized: true
        };
      }
      
      const { data, error } = await supabase.rpc(
        'validate_and_process_webhook',
        { webhook_data: cleanWebhookData }
      );
      
      console.log('🔍 OPERATION TIMESTAMP [post-db-function]:', new Date().toISOString());
      
      if (error) {
        console.error('🚨 ERROR: Database function returned an error:', error.message);
        console.error('🔬 ERROR DETAILS:', JSON.stringify(error));
        throw new Error(`Database function error: ${error.message}`);
      }
      
      if (!data) {
        console.error('🚨 ERROR: Database function returned no data');
        throw new Error('No data returned from database function');
      }
      
      console.log('✅ SUCCESS: Database function processed webhook successfully');
      console.log('📊 DB FUNCTION RESULT:', JSON.stringify(data));
      
      return {
        success: data.success,
        webhook_id: data.webhook_id,
        call_record_id: data.call_record_id,
        error: data.error
      };
    }
  } catch (error) {
    console.error('🚨 CRITICAL ERROR: Exception in processWebhookViaFunction:', error.message);
    console.error('Stack trace:', error.stack);
    
    throw error;
  }
}

/**
 * Core webhook processing logic with improved error handling and flow
 */
export async function processWebhookData(webhookData: any) {
  try {
    // STEP 1: Log the incoming webhook data structure in detail
    logWebhookDetails(webhookData);

    // STEP 2: Validate the webhook data with additional checks
    validateIncomingWebhook(webhookData);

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

    // STEP 5: Create call record
    const callRecord = await createCallRecord(callData);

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

    // Verify the call record exists
    await verifyCallRecord(callRecord.id);

    console.log('✅ SUCCESS: Webhook processing completed successfully');
    return { 
      success: true, 
      webhook_id: webhookRecord.id,
      call_record_id: callRecord.id
    };
  } catch (error) {
    console.error('🚨 CRITICAL ERROR: Webhook processing failed:', error.message);
    console.error('Stack trace:', error.stack);
    console.error('Error type:', error.constructor.name);
    
    throw error;
  }
}
