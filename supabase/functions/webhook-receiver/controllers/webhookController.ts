
import { corsHeaders } from "../utils/corsHeaders.ts";
import { extractCallData } from "../utils/webhookParser.ts";
import { 
  storeWebhookCall, 
  markWebhookAsProcessed
} from "../services/webhookService.ts";
import {
  validateCallData,
  logCallData
} from "../services/callDataValidator.ts";
import {
  createCallViaRPC
} from "../services/callRPC.ts";
import {
  createCallDirectly
} from "../services/callDirectInsert.ts";

// Validate the webhook data structure
function validateWebhookData(webhookData: any): boolean {
  if (!webhookData) {
    console.error('🚨 ERROR: Webhook data is null or undefined');
    return false;
  }

  // Check if it has basic structure we expect
  if (typeof webhookData !== 'object') {
    console.error('🚨 ERROR: Webhook data is not an object:', typeof webhookData);
    return false;
  }

  // Basic validation - check for call_id which should be present in all valid webhook data
  if (!webhookData.call_id) {
    console.error('🚨 ERROR: Webhook data missing required field: call_id');
    return false;
  }

  console.log('✅ SUCCESS: Webhook data passed validation');
  return true;
}

// Process the webhook call data and create a call record
export async function processWebhook(req: Request): Promise<Response> {
  console.log('🔍 DIAGNOSTIC: Received webhook request');
  console.log('🔍 DIAGNOSTIC: Request method:', req.method);
  console.log('🔍 DIAGNOSTIC: Request content-type:', req.headers.get('content-type'));
  console.log('🔍 DIAGNOSTIC: Request headers:', JSON.stringify(Object.fromEntries([...req.headers])));
  
  try {
    // Get the webhook payload
    let webhookData;
    try {
      // Check if we have the correct content type for JSON parsing
      const contentType = req.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        console.warn('⚠️ WARNING: Request Content-Type is not application/json:', contentType);
        console.log('🔍 DIAGNOSTIC: Will attempt to parse JSON anyway');
      }
      
      const text = await req.text();
      console.log('🔍 DIAGNOSTIC: Raw request body:', text.substring(0, 500) + (text.length > 500 ? '...' : ''));
      
      try {
        webhookData = JSON.parse(text);
        console.log('🔍 DIAGNOSTIC: Successfully parsed JSON webhook payload');
      } catch (jsonError) {
        console.error('🚨 ERROR: Failed to parse JSON:', jsonError.message);
        console.log('🔍 DIAGNOSTIC: First 100 chars of payload:', text.substring(0, 100));
        throw new Error(`Invalid JSON in request body: ${jsonError.message}`);
      }
      
      const webhookPreview = { ...webhookData };
      // Remove large fields for log preview
      delete webhookPreview.transcript;
      delete webhookPreview.concatenated_transcript;
      delete webhookPreview.summary;
      console.log('🔍 DIAGNOSTIC: Webhook payload preview:', JSON.stringify(webhookPreview).substring(0, 500) + '...');
    } catch (parseError) {
      console.error('🚨 CRITICAL ERROR: Failed to parse webhook payload:', parseError);
      return new Response(
        JSON.stringify({ 
          success: false, 
          message: "Failed to parse webhook payload",
          error: parseError.message 
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400,
        }
      );
    }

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
      
      if (!webhookCall.id) {
        console.error('🚨 ERROR: storeWebhookCall returned record without id:', JSON.stringify(webhookCall));
        throw new Error('Failed to store webhook data: No ID in returned record');
      }
      
      console.log('✅ SUCCESS: Raw webhook data stored with ID:', webhookCall.id);
    } catch (webhookStoreError) {
      console.error('🚨 CRITICAL ERROR: Failed to store webhook data:', webhookStoreError);
      console.error('Stack trace:', webhookStoreError.stack);
      return new Response(
        JSON.stringify({ 
          success: false, 
          message: "Failed to store webhook data",
          error: webhookStoreError.message,
          stack: webhookStoreError.stack
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 500,
        }
      );
    }

    try {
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

      // Mark webhook call as processed - CRITICAL FIX: Add extensive null checking
      try {
        if (webhookCall && webhookCall.id) {
          console.log('🔍 DIAGNOSTIC: Marking webhook call as processed, ID:', webhookCall.id);
          await markWebhookAsProcessed(webhookCall.id);
          console.log('✅ SUCCESS: Webhook marked as processed');
        } else {
          console.warn('⚠️ WARNING: Cannot mark webhook as processed: webhookCall or webhookCall.id is null');
          console.log('🔍 DIAGNOSTIC: webhookCall value:', JSON.stringify(webhookCall));
          // Important: This should not happen if the earlier validation passed!
        }
      } catch (markError) {
        console.error('⚠️ WARNING: Failed to mark webhook as processed:', markError.message);
        console.error('Stack trace:', markError.stack);
        // Continue even if marking fails
      }

    } catch (callProcessingError) {
      console.error('🚨 ERROR: Error processing call data:', callProcessingError.message);
      console.error('Stack trace:', callProcessingError.stack);
      
      return new Response(
        JSON.stringify({ 
          success: true, 
          message: "Webhook stored but processing failed",
          error: callProcessingError.message,
          stack: callProcessingError.stack
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 202, // Accepted but with issues
        }
      );
    }

    console.log('✅ SUCCESS: Webhook processing completed successfully');
    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });

  } catch (error) {
    console.error('🚨 CRITICAL ERROR: Unhandled error processing webhook:', error.message);
    console.error('Stack trace:', error.stack);
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message,
        stack: error.stack
      }),
      {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
}
