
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
    
    // After successfully processing the webhook, trigger the SMS notification system
    try {
      const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
      const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
      
      console.log('🔍 Ensuring SMS notification trigger is set up...');
      
      // Call the create-sms-notification-trigger function
      const smsResponse = await fetch(`${supabaseUrl}/functions/v1/create-sms-notification-trigger`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${serviceKey}`,
        },
      });
      
      if (smsResponse.ok) {
        const smsResult = await smsResponse.json();
        console.log('✅ SUCCESS: SMS notification trigger setup result:', smsResult);
      } else {
        console.error('⚠️ WARNING: SMS notification trigger setup failed:', await smsResponse.text());
      }
    } catch (smsError) {
      console.error('⚠️ WARNING: Failed to ensure SMS notification trigger:', smsError);
      // Don't fail the request if SMS trigger creation fails
    }
    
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
