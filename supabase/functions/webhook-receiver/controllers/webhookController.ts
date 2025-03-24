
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
    console.log('Received webhook request');
    
    // Get the webhook payload
    const webhookData = await req.json();
    console.log('Webhook data received:', JSON.stringify(webhookData, null, 2));

    // Store raw webhook data first
    let webhookCall;
    try {
      console.log('Attempting to store raw webhook data...');
      webhookCall = await storeWebhookCall(webhookData);
      console.log('Raw webhook data stored successfully with ID:', webhookCall.id);
    } catch (webhookStoreError) {
      console.error('CRITICAL ERROR: Failed to store webhook data:', webhookStoreError);
      return new Response(
        JSON.stringify({ 
          success: false, 
          message: "Failed to store webhook data",
          error: webhookStoreError.message 
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 500,
        }
      );
    }

    try {
      // Validate the webhook data
      console.log('Validating webhook data...');
      if (!validateWebhookData(webhookData)) {
        console.error('Validation failed: Invalid webhook data structure');
        throw new Error('Invalid webhook data');
      }
      console.log('Webhook data validation successful');

      // Extract call data from webhook
      console.log('Extracting call data from webhook...');
      const callData = extractCallData(webhookData);
      console.log('Call data extracted:', JSON.stringify(callData, null, 2));

      // First attempt: Use RPC for insertion
      let callRecordCreated = false;
      let callRecord = null;
      
      try {
        console.log('Attempting to create call record via RPC...');
        callRecord = await createCallViaRPC(callData);
        console.log('RPC call result:', JSON.stringify(callRecord, null, 2));
        
        if (callRecord) {
          console.log('Call record created successfully via RPC');
          callRecordCreated = true;
        } else {
          console.warn('RPC call did not throw an error but returned null/undefined');
        }
      } catch (rpcError) {
        console.error('RPC call threw an exception:', rpcError);
        console.error('RPC error details:', rpcError.message, typeof rpcError);
        
        if (rpcError.stack) {
          console.error('RPC error stack:', rpcError.stack);
        }
        
        // Second attempt: Use direct insertion if RPC failed
        console.warn('RPC insert failed, falling back to direct insertion');
        try {
          console.log('Attempting direct insertion into calls table...');
          callRecord = await createCallDirectly(callData);
          console.log('Direct insertion result:', JSON.stringify(callRecord, null, 2));
          
          if (callRecord) {
            console.log('Call record created successfully via direct insertion');
            callRecordCreated = true;
          } else {
            console.warn('Direct insert did not throw an error but returned null/undefined');
          }
        } catch (directInsertError) {
          console.error('Direct insert threw an exception:', directInsertError);
          console.error('Direct insert error details:', directInsertError.message, typeof directInsertError);
          
          if (directInsertError.stack) {
            console.error('Direct insert error stack:', directInsertError.stack);
          }
          
          throw new Error(`Both RPC and direct insert failed. Last error: ${directInsertError.message}`);
        }
      }

      if (!callRecordCreated) {
        console.error('Call record creation failed without throwing an exception');
        throw new Error('Failed to create call record');
      }

      // Mark webhook call as processed
      try {
        console.log('Marking webhook call as processed, ID:', webhookCall.id);
        await markWebhookAsProcessed(webhookCall.id);
        console.log('Webhook marked as processed successfully');
      } catch (markError) {
        console.error('Failed to mark webhook as processed:', markError);
        // Continue even if marking fails
      }

    } catch (callProcessingError) {
      console.error('Error processing call data:', callProcessingError);
      
      return new Response(
        JSON.stringify({ 
          success: true, 
          message: "Webhook stored but processing failed",
          error: callProcessingError.message 
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 202, // Accepted but with issues
        }
      );
    }

    console.log('Webhook processing completed successfully');
    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });

  } catch (error) {
    console.error('Unhandled error processing webhook:', error);
    if (error.stack) {
      console.error('Error stack:', error.stack);
    }
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message 
      }),
      {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
}
