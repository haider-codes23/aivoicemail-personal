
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
    
    // Get or create the Supabase client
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
    
    // Call the process_webhook function directly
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
