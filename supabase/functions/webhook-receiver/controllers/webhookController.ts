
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
    const webhookCall = await storeWebhookCall(webhookData);

    try {
      // Validate the webhook data
      if (!validateWebhookData(webhookData)) {
        throw new Error('Invalid webhook data');
      }

      // Extract call data from webhook
      const callData = extractCallData(webhookData);
      console.log('Creating call record with data:', JSON.stringify(callData, null, 2));

      // First attempt: Use RPC for insertion
      let callRecordCreated = false;
      
      try {
        await createCallViaRPC(callData);
        callRecordCreated = true;
      } catch (rpcError) {
        console.error('RPC call threw an exception:', rpcError);
        
        // Second attempt: Use direct insertion if RPC failed
        console.warn('RPC insert failed, falling back to direct insertion');
        try {
          await createCallDirectly(callData);
          callRecordCreated = true;
        } catch (directInsertError) {
          console.error('Direct insert threw an exception:', directInsertError);
          throw new Error(`Both RPC and direct insert failed. Last error: ${directInsertError.message}`);
        }
      }

      if (!callRecordCreated) {
        throw new Error('Failed to create call record');
      }

      // Mark webhook call as processed
      await markWebhookAsProcessed(webhookCall.id);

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

    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });

  } catch (error) {
    console.error('Error processing webhook:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
}
