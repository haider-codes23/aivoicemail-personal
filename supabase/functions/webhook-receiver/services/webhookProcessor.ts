
import { extractCallData } from "../utils/extractors/callDataExtractor.ts";
import { validateCallData, logCallData } from "./callDataValidator.ts";
import { storeWebhookCall, markWebhookAsProcessed } from "./webhookService.ts";
import { validateIncomingWebhook, logWebhookDetails } from "./webhookValidationService.ts";
import { createCallRecord, verifyCallRecord } from "./callCreationService.ts";
import { createSupabaseClient } from "../utils/supabaseClient.ts";

/**
 * Process webhook data using the database function - this is now the 
 * PRIMARY method used for processing webhooks
 */
export async function processWebhookViaFunction(webhookData: any, supabaseClient: any = null) {
  try {
    // Log the webhook data for debugging
    logWebhookDetails(webhookData);
    
    // Get or create the Supabase client
    const supabase = supabaseClient || createSupabaseClient();
    
    console.log('🔍 DIAGNOSTIC: Using process_webhook database function as primary path...');
    console.log('🔍 OPERATION TIMESTAMP [pre-db-function]:', new Date().toISOString());
    
    // Ensure webhookData is properly JSON serializable
    let cleanWebhookData;
    try {
      // Test serialization first to catch any circular references
      const serialized = JSON.stringify(webhookData);
      cleanWebhookData = JSON.parse(serialized);
      console.log('✅ SUCCESS: Webhook data successfully serialized for database function');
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
      console.log('📊 SANITIZED DATA:', JSON.stringify(cleanWebhookData));
    }
    
    // Call the process_webhook function directly - this is now our primary path
    console.log('🔍 DIAGNOSTIC: Calling process_webhook database function directly...');
    let { data, error } = await supabase.rpc(
      'process_webhook',
      { webhook_data: cleanWebhookData }
    );
    
    console.log('🔍 OPERATION TIMESTAMP [post-db-function]:', new Date().toISOString());
    
    if (error) {
      console.error('🚨 ERROR: process_webhook function returned an error:', error.message);
      console.error('🔬 ERROR DETAILS:', JSON.stringify(error));
      
      // Fall back to validate_and_process_webhook function
      console.log('🔍 DIAGNOSTIC: Falling back to validate_and_process_webhook function...');
      const { data: validateData, error: validateError } = await supabase.rpc(
        'validate_and_process_webhook',
        { webhook_data: cleanWebhookData }
      );
      
      if (validateError) {
        console.error('🚨 ERROR: validate_and_process_webhook function also failed:', validateError.message);
        console.error('🔬 ERROR DETAILS:', JSON.stringify(validateError));
        
        // Last resort: Fall back to direct method
        console.log('🔍 DIAGNOSTIC: All database functions failed. Falling back to direct method...');
        return await processWebhookData(webhookData);
      }
      
      data = validateData;
      console.log('✅ SUCCESS: validate_and_process_webhook function succeeded as fallback');
    } else {
      console.log('✅ SUCCESS: process_webhook function processed webhook successfully');
    }
    
    if (!data) {
      console.error('🚨 ERROR: Database function returned no data');
      throw new Error('No data returned from database function');
    }
    
    console.log('📊 DB FUNCTION RESULT:', JSON.stringify(data));
    
    // Verify the record exists in the database
    if (data.webhook_id) {
      console.log('🔍 DIAGNOSTIC: Verifying webhook record in database...');
      
      const { data: verifyData, error: verifyError } = await supabase
        .from('webhook_calls')
        .select('*')
        .eq('id', data.webhook_id)
        .maybeSingle();
        
      if (verifyError) {
        console.error('🚨 ERROR: Verification query failed:', verifyError.message);
      } else if (verifyData) {
        console.log('✅ FINAL VERIFICATION: Webhook record confirmed in database with ID:', verifyData.id);
      } else {
        console.error('🚨 ERROR: Verification query returned no data despite successful processing');
      }
    }
    
    // Also verify the call record
    if (data.call_record_id) {
      console.log('🔍 DIAGNOSTIC: Verifying call record in database...');
      
      const { data: verifyCallData, error: verifyCallError } = await supabase
        .from('calls')
        .select('id, call_id')
        .eq('id', data.call_record_id)
        .maybeSingle();
        
      if (verifyCallError) {
        console.error('🚨 ERROR: Call verification query failed:', verifyCallError.message);
      } else if (verifyCallData) {
        console.log('✅ FINAL VERIFICATION: Call record confirmed in database with ID:', verifyCallData.id);
      } else {
        console.error('🚨 ERROR: Call verification query returned no data despite successful processing');
      }
    }
    
    return {
      success: data.success,
      webhook_id: data.webhook_id,
      call_record_id: data.call_record_id,
      error: data.error
    };
  } catch (error) {
    console.error('🚨 CRITICAL ERROR: Exception in processWebhookViaFunction:', error.message);
    console.error('Stack trace:', error.stack);
    
    // Last resort fallback
    console.log('🔍 DIAGNOSTIC: Exception handling in database function path, falling back to direct method');
    return await processWebhookData(webhookData);
  }
}

/**
 * Core webhook processing logic with improved error handling and flow
 * Now used as a fallback if the database function fails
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
