
import { extractCallData } from "../utils/extractors/callDataExtractor.ts";
import { validateCallData, logCallData } from "./callDataValidator.ts";
import { storeWebhookCall, markWebhookAsProcessed } from "./webhookService.ts";
import { validateIncomingWebhook, logWebhookDetails } from "./webhookValidationService.ts";
import { createCallRecord, verifyCallRecord } from "./callCreationService.ts";
import { createSupabaseClient } from "../utils/supabaseClient.ts";

/**
 * Process webhook data using the database function - this is our primary method
 * for processing webhooks with simplified, direct approach
 */
export async function processWebhookViaFunction(webhookData: any, supabaseClient: any = null) {
  try {
    // Log the webhook data for debugging
    console.log('🔍 DIAGNOSTIC: Processing webhook via database function...');
    console.log('📊 WEBHOOK DATA KEYS:', Object.keys(webhookData || {}));
    
    // Get or create the Supabase client with explicit service role
    const supabase = supabaseClient || createSupabaseClient();
    
    // Ensure webhookData is properly JSON serializable
    let cleanWebhookData;
    try {
      // Test serialization first to catch any circular references
      const serialized = JSON.stringify(webhookData);
      cleanWebhookData = JSON.parse(serialized);
      console.log('✅ SUCCESS: Webhook data successfully serialized');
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
    
    // Try direct database operations first as a test
    try {
      console.log('🔍 DIAGNOSTIC: Testing direct database access with a simple insert...');
      
      // Create a test webhook record to verify database access
      const testData = {
        call_data: { test: true, timestamp: new Date().toISOString() },
        processed: false
      };
      
      const { data: testInsertData, error: testInsertError } = await supabase
        .from('webhook_calls')
        .insert(testData)
        .select();
        
      if (testInsertError) {
        console.error('🚨 ERROR: Test insert failed:', testInsertError.message);
        console.error('🔬 ERROR DETAILS:', JSON.stringify(testInsertError));
        console.log('🔍 DIAGNOSTIC: Attempting fallback with validate_and_process_webhook...');
        
        // Try the validator function as fallback
        const { data: validatorData, error: validatorError } = await supabase.rpc(
          'validate_and_process_webhook',
          { webhook_data: cleanWebhookData }
        );
        
        if (validatorError) {
          console.error('🚨 ERROR: Validator function failed:', validatorError.message);
          // Fall back to direct processing as last resort
          return await processWebhookData(webhookData);
        }
        
        console.log('✅ SUCCESS: Validator function completed:', JSON.stringify(validatorData));
        return {
          success: validatorData && validatorData.success !== false,
          webhook_id: validatorData ? validatorData.webhook_id : null,
          call_record_id: validatorData ? validatorData.call_record_id : null,
          error: validatorData ? validatorData.error : 'Unknown error'
        };
      }
      
      console.log('✅ SUCCESS: Test insert succeeded:', JSON.stringify(testInsertData));
      
      // Clean up test data
      if (testInsertData && testInsertData.length > 0) {
        const { error: deleteError } = await supabase
          .from('webhook_calls')
          .delete()
          .eq('id', testInsertData[0].id);
          
        if (deleteError) {
          console.warn('⚠️ WARNING: Could not delete test record:', deleteError.message);
        } else {
          console.log('✅ SUCCESS: Test record deleted successfully');
        }
      }
    } catch (testError) {
      console.error('🚨 ERROR: Database test failed:', testError.message);
      console.error('Stack trace:', testError.stack);
    }
    
    // Now try direct insert of actual webhook data
    console.log('🔍 DIAGNOSTIC: Inserting actual webhook data directly...');
    const { data: directInsertData, error: directInsertError } = await supabase
      .from('webhook_calls')
      .insert({
        call_data: cleanWebhookData,
        processed: false
      })
      .select();
      
    if (directInsertError) {
      console.error('🚨 ERROR: Direct webhook insert failed:', directInsertError.message);
    } else {
      console.log('✅ SUCCESS: Direct webhook insert succeeded:', JSON.stringify(directInsertData));
      
      // Now try to extract and insert call data directly
      try {
        const callData = extractCallData(webhookData);
        console.log('📊 EXTRACTED CALL DATA:', JSON.stringify(callData));
        
        // Insert call record directly
        const { data: directCallData, error: directCallError } = await supabase
          .from('calls')
          .insert({
            call_id: callData.call_id,
            cheslin_phone_number: callData.cheslin_phone_number,
            from_number: callData.from_number,
            call_length: callData.call_length,
            created_at: callData.created_at,
            transcript: callData.transcript,
            summary: callData.summary,
            reservation_success: callData.reservation_success,
            variables: callData.variables,
            metadata: callData.metadata
          })
          .select();
          
        if (directCallError) {
          console.error('🚨 ERROR: Direct call insert failed:', directCallError.message);
        } else {
          console.log('✅ SUCCESS: Direct call insert succeeded:', JSON.stringify(directCallData));
          
          // Update webhook as processed
          if (directInsertData && directInsertData.length > 0) {
            const { error: updateError } = await supabase
              .from('webhook_calls')
              .update({ processed: true })
              .eq('id', directInsertData[0].id);
              
            if (updateError) {
              console.warn('⚠️ WARNING: Could not mark webhook as processed:', updateError.message);
            }
          }
          
          return {
            success: true,
            webhook_id: directInsertData && directInsertData.length > 0 ? directInsertData[0].id : null,
            call_record_id: directCallData && directCallData.length > 0 ? directCallData[0].id : null,
            error: null
          };
        }
      } catch (extractError) {
        console.error('🚨 ERROR: Failed to extract or process call data:', extractError.message);
      }
    }
    
    // Try the process_webhook function as our main method
    console.log('🔍 DIAGNOSTIC: Calling process_webhook database function...');
    console.log('🔍 TIMESTAMP [pre-process]:', new Date().toISOString());
    
    const { data, error } = await supabase.rpc(
      'process_webhook',
      { webhook_data: cleanWebhookData }
    );
    
    console.log('🔍 TIMESTAMP [post-process]:', new Date().toISOString());
    
    if (error) {
      console.error('🚨 ERROR: Database function returned an error:', error.message);
      console.error('🔬 ERROR DETAILS:', JSON.stringify(error));
      
      // If the primary method fails, fall back to direct processing
      console.log('🔍 DIAGNOSTIC: Database function failed. Falling back to direct method...');
      return await processWebhookData(webhookData);
    }
    
    console.log('✅ SUCCESS: Database function completed successfully');
    console.log('📊 RESULT:', JSON.stringify(data));
    
    // Verify the records exist - this helps with debugging
    if (data && data.webhook_id) {
      console.log('🔍 DIAGNOSTIC: Verifying webhook record exists with ID:', data.webhook_id);
      const { data: verifyData, error: verifyError } = await supabase
        .from('webhook_calls')
        .select('id, processed')
        .eq('id', data.webhook_id)
        .single();
        
      if (verifyError) {
        console.error('⚠️ WARNING: Verification query failed:', verifyError.message);
      } else if (verifyData) {
        console.log('✅ VERIFICATION: Webhook record confirmed in database:', verifyData);
      } else {
        console.error('⚠️ WARNING: No webhook record found with ID:', data.webhook_id);
      }
    }
    
    if (data && data.call_record_id) {
      console.log('🔍 DIAGNOSTIC: Verifying call record exists with ID:', data.call_record_id);
      const { data: verifyCallData, error: verifyCallError } = await supabase
        .from('calls')
        .select('id, call_id')
        .eq('id', data.call_record_id)
        .single();
        
      if (verifyCallError) {
        console.error('⚠️ WARNING: Call verification query failed:', verifyCallError.message);
      } else if (verifyCallData) {
        console.log('✅ VERIFICATION: Call record confirmed in database:', verifyCallData);
      } else {
        console.error('⚠️ WARNING: No call record found with ID:', data.call_record_id);
      }
    }
    
    return {
      success: data && data.success !== false,
      webhook_id: data ? data.webhook_id : null,
      call_record_id: data ? data.call_record_id : null,
      error: data ? data.error : 'Unknown error'
    };
  } catch (error) {
    console.error('🚨 CRITICAL ERROR: Exception in processWebhookViaFunction:', error.message);
    console.error('Stack trace:', error.stack);
    
    // Last resort fallback
    console.log('🔍 DIAGNOSTIC: Exception in database function path, falling back to direct method');
    return await processWebhookData(webhookData);
  }
}

/**
 * Backup direct webhook processing logic when database function fails
 */
export async function processWebhookData(webhookData: any) {
  try {
    console.log('🔍 DIAGNOSTIC: Using direct webhook processing method');
    
    // Log and validate the webhook data
    logWebhookDetails(webhookData);
    validateIncomingWebhook(webhookData);

    // Store the webhook data
    console.log('🔍 DIAGNOSTIC: Storing raw webhook data directly...');
    const webhookRecord = await storeWebhookCall(webhookData);
    console.log('✅ SUCCESS: Raw webhook data stored with ID:', webhookRecord.id);

    // Extract and validate call data
    console.log('🔍 DIAGNOSTIC: Extracting call data from webhook...');
    const callData = extractCallData(webhookData);
    
    if (!validateCallData(callData)) {
      console.error('🚨 ERROR: Call data validation failed');
      throw new Error('Invalid call data after extraction');
    }
    
    // Log call data for debugging
    logCallData(callData);

    // Create call record
    console.log('🔍 DIAGNOSTIC: Creating call record directly...');
    const callRecord = await createCallRecord(callData);
    console.log('✅ SUCCESS: Call record created with ID:', callRecord.id);

    // Mark webhook as processed
    console.log('🔍 DIAGNOSTIC: Marking webhook as processed, ID:', webhookRecord.id);
    await markWebhookAsProcessed(webhookRecord.id);
    console.log('✅ SUCCESS: Webhook marked as processed');

    // Verify the call record exists
    await verifyCallRecord(callRecord.id);

    console.log('✅ SUCCESS: Direct webhook processing completed successfully');
    return { 
      success: true, 
      webhook_id: webhookRecord.id,
      call_record_id: callRecord.id
    };
  } catch (error) {
    console.error('🚨 CRITICAL ERROR: Direct webhook processing failed:', error.message);
    console.error('Stack trace:', error.stack);
    
    throw error;
  }
}
