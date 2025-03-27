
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
    
    // FIX: Try direct database insertion as a fallback in case RPC is failing
    // First attempt using RPC (database function)
    const { data, error } = await supabase.rpc(
      'validate_and_process_webhook',
      { webhook_data: webhookData }
    );
    
    console.log('🔍 OPERATION TIMESTAMP [post-db-function]:', new Date().toISOString());
    
    if (error) {
      console.error('🚨 ERROR: Database function returned an error:', error.message);
      console.error('🔬 ERROR DETAILS:', JSON.stringify(error));
      
      // Fallback to direct insert since RPC failed
      console.log('🔍 DIAGNOSTIC: Attempting direct insert fallback since RPC failed...');
      
      // First store webhook data
      const webhookRecord = await storeWebhookCall(webhookData);
      
      if (!webhookRecord || !webhookRecord.id) {
        throw new Error('Failed to store webhook data during fallback process');
      }
      
      // Extract and process call data
      const callData = extractCallData(webhookData);
      if (!validateCallData(callData)) {
        throw new Error('Invalid call data during fallback process');
      }
      
      // Create call record directly
      const callRecord = await createCallRecord(callData);
      
      if (!callRecord || !callRecord.id) {
        throw new Error('Failed to create call record during fallback process');
      }
      
      // Mark webhook as processed
      await markWebhookAsProcessed(webhookRecord.id);
      
      // Return success with IDs
      console.log('✅ SUCCESS: Webhook processed via fallback method');
      return {
        success: true,
        webhook_id: webhookRecord.id,
        call_record_id: callRecord.id,
        fallback_method: true
      };
    }
    
    if (!data) {
      console.error('🚨 ERROR: Database function returned no data');
      throw new Error('No data returned from database function');
    }
    
    console.log('✅ SUCCESS: Database function processed webhook successfully');
    console.log('📊 DB FUNCTION RESULT:', JSON.stringify(data));
    
    // Explicitly verify data in the database to confirm records were created
    if (data.webhook_id && data.call_record_id) {
      console.log('🔍 DIAGNOSTIC: Performing explicit verification of created records...');
      
      // Verify webhook record exists
      const { data: webhookData, error: webhookError } = await supabase
        .from('webhook_calls')
        .select('id, processed')
        .eq('id', data.webhook_id)
        .maybeSingle();
        
      if (webhookError || !webhookData) {
        console.error('🚨 ERROR: Could not verify webhook record creation:', webhookError?.message || 'Record not found');
        console.error('🔍 DIAGNOSTIC: Attempting to check if the record exists using different query...');
        
        // Try a more general query to see if any webhooks exist
        const { data: recentWebhooks, error: recentError } = await supabase
          .from('webhook_calls')
          .select('id, processed, received_at')
          .order('received_at', { ascending: false })
          .limit(5);
          
        if (recentError) {
          console.error('🚨 ERROR: Recent webhooks query failed:', recentError.message);
        } else if (recentWebhooks && recentWebhooks.length > 0) {
          console.log('🔍 DIAGNOSTIC: Found recent webhooks:', recentWebhooks.length);
          console.log('📊 RECENT WEBHOOK IDs:', recentWebhooks.map((w: any) => w.id).join(', '));
        } else {
          console.error('🚨 ERROR: No webhook records found at all');
        }
      } else {
        console.log('✅ VERIFICATION: Webhook record exists:', JSON.stringify(webhookData));
      }
      
      // Verify call record exists
      const { data: callData, error: callError } = await supabase
        .from('calls')
        .select('id, call_id')
        .eq('id', data.call_record_id)
        .maybeSingle();
        
      if (callError || !callData) {
        console.error('🚨 ERROR: Could not verify call record creation:', callError?.message || 'Record not found');
        
        // Try a more general query to see if any calls exist
        const { data: recentCalls, error: recentCallError } = await supabase
          .from('calls')
          .select('id, call_id, created_at')
          .order('created_at', { ascending: false })
          .limit(5);
          
        if (recentCallError) {
          console.error('🚨 ERROR: Recent calls query failed:', recentCallError.message);
        } else if (recentCalls && recentCalls.length > 0) {
          console.log('🔍 DIAGNOSTIC: Found recent calls:', recentCalls.length);
          console.log('📊 RECENT CALL IDs:', recentCalls.map((c: any) => c.id).join(', '));
        } else {
          console.error('🚨 ERROR: No call records found at all');
        }
      } else {
        console.log('✅ VERIFICATION: Call record exists:', JSON.stringify(callData));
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
    
    // Check if the database is actually accessible
    try {
      const supabase = supabaseClient || createSupabaseClient();
      console.log('🔍 DIAGNOSTIC: Testing direct table access...');
      
      // Try direct table access
      const { data: testData, error: testError } = await supabase
        .from('webhook_calls')
        .select('count(*)', { count: 'exact', head: true });
        
      console.log('🔍 DIAGNOSTIC: Direct webhook_calls count result:', testData);
      if (testError) {
        console.error('🔬 DIAGNOSTIC: Direct table access error:', testError.message);
      }
      
      // Try manual insertion as a test
      console.log('🔍 DIAGNOSTIC: Testing manual insertion...');
      const testPayload = {
        call_data: { test: true, timestamp: new Date().toISOString() },
        processed: false
      };
      
      const { data: insertData, error: insertError } = await supabase
        .from('webhook_calls')
        .insert(testPayload)
        .select();
        
      console.log('🔍 DIAGNOSTIC: Manual insertion result:', insertData ? 'Success' : 'No data returned');
      if (insertError) {
        console.error('🔬 DIAGNOSTIC: Manual insertion error:', insertError.message);
      } else if (!insertData) {
        console.warn('⚠️ WARNING: Insertion appeared to succeed but returned no data');
      }
    } catch (diagError) {
      console.error('🚨 DIAGNOSTIC ERROR:', diagError.message);
    }
    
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
    return { success: true, callRecord };
  } catch (error) {
    console.error('🚨 CRITICAL ERROR: Webhook processing failed:', error.message);
    console.error('Stack trace:', error.stack);
    console.error('Error type:', error.constructor.name);
    
    throw error;
  }
}
