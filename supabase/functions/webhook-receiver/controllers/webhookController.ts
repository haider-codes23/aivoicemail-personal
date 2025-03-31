
import { corsHeaders } from "../utils/corsHeaders.ts";
import { processWebhookViaFunction } from "../services/webhookProcessor.ts";

// Process the webhook call data and create a call record
export async function processWebhook(req: Request): Promise<Response> {
  console.log('🔍 Received webhook request');
  console.log('🔍 Request method:', req.method);
  console.log('🔍 Request URL:', req.url);
  
  try {
    // Get the webhook payload
    const webhookData = await req.json();
    
    if (!webhookData) {
      console.error('❌ ERROR: Webhook payload is empty');
      return new Response(
        JSON.stringify({
          success: false,
          message: "Webhook payload is empty"
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400,
        }
      );
    }
    
    console.log('🔍 Webhook payload parsed successfully');
    console.log('🔍 WEBHOOK DATA KEYS:', Object.keys(webhookData));
    
    // Process the webhook data with direct approach
    console.log('🔍 Beginning webhook data processing...');
    const result = await processWebhookViaFunction(webhookData);
    
    if (!result.success) {
      console.error('❌ ERROR: Processing failed:', result.error);
      return new Response(
        JSON.stringify({ 
          success: false,
          message: "Webhook processing failed",
          error: result.error
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 500,
        }
      );
    }
    
    // The SMS notification trigger should already be set up in the database
    // and it will be automatically triggered by the insert to the calls table
    
    return new Response(
      JSON.stringify({ 
        success: true,
        message: "Webhook processed successfully",
        call_id: result.call_record_id,
        webhook_id: result.webhook_id
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );
  } catch (error) {
    console.error('❌ ERROR: Error processing webhook:', error.message);
    console.error('Stack trace:', error.stack);
    
    return new Response(
      JSON.stringify({ 
        success: false, 
        message: "Webhook processing failed",
        error: error.message,
        stack: error.stack
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      }
    );
  }
}
