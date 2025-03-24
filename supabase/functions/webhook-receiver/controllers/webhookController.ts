
import { corsHeaders } from "../utils/corsHeaders.ts";
import { extractCallData, validateWebhookData } from "../utils/webhookParser.ts";
import { 
  storeWebhookCall, 
  markWebhookAsProcessed, 
  createCallViaRPC, 
  createCallDirectly 
} from "../services/callService.ts";

// Process the webhook call data and create a call record
export async function processWebhook(req: Request): Promise<Response> {
  try {
    console.log('🔍 DIAGNOSTIC: Received webhook request');
    
    // Get the webhook payload
    let webhookData;
    try {
      webhookData = await req.json();
      console.log('🔍 DIAGNOSTIC: Webhook payload parsed successfully');
      console.log('🔍 DIAGNOSTIC: Webhook payload preview:', JSON.stringify({
        call_id: webhookData.call_id,
        to: webhookData.to,
        from: webhookData.from,
        call_length: webhookData.call_length,
        // Excluding large fields from logs
      }));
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

    // Store raw webhook data first
    let webhookCall;
    try {
      console.log('🔍 DIAGNOSTIC: Attempting to store raw webhook data...');
      webhookCall = await storeWebhookCall(webhookData);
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
      console.log('📊 DATA: Call data summary:', JSON.stringify({
        call_id: callData.call_id,
        cheslin_phone_number: callData.cheslin_phone_number,
        from_number: callData.from_number,
        call_length: callData.call_length,
        created_at: callData.created_at,
        reservation_success: callData.reservation_success,
      }));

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

      // Mark webhook call as processed
      try {
        console.log('🔍 DIAGNOSTIC: Marking webhook call as processed, ID:', webhookCall.id);
        await markWebhookAsProcessed(webhookCall.id);
        console.log('✅ SUCCESS: Webhook marked as processed');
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
