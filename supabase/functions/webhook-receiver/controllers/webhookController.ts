
import { corsHeaders } from "../utils/corsHeaders.ts";
import { parseWebhookPayload } from "../utils/requestParser.ts";
import { processWebhookData } from "../services/webhookProcessor.ts";

// Process the webhook call data and create a call record
export async function processWebhook(req: Request): Promise<Response> {
  console.log('🔍 DIAGNOSTIC: Received webhook request');
  console.log('🔍 DIAGNOSTIC: Request method:', req.method);
  console.log('🔍 DIAGNOSTIC: Request headers:', JSON.stringify(Object.fromEntries([...req.headers])));
  
  try {
    // Get the webhook payload
    let webhookData;
    try {
      webhookData = await parseWebhookPayload(req);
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

    try {
      // Process the webhook data
      await processWebhookData(webhookData);

      console.log('✅ SUCCESS: Webhook processing completed successfully');
      return new Response(JSON.stringify({ success: true }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      });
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
