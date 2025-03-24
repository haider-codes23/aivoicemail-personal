
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { corsHeaders } from "./utils/corsHeaders.ts";
import { processWebhook } from "./controllers/webhookController.ts";

console.log('🚀 Webhook receiver function starting...');

serve(async (req) => {
  try {
    // Handle CORS preflight requests
    if (req.method === 'OPTIONS') {
      console.log('🔍 DIAGNOSTIC: Handling CORS preflight request');
      return new Response(null, { headers: corsHeaders });
    }
    
    // Log the endpoint being called
    console.log(`🔍 DIAGNOSTIC: Processing ${req.method} request to ${new URL(req.url).pathname}`);
    
    // Process the webhook request
    return await processWebhook(req);
  } catch (error) {
    console.error('🚨 CRITICAL ERROR: Unhandled exception in webhook-receiver:', error.message);
    console.error('Stack trace:', error.stack);
    
    return new Response(
      JSON.stringify({ 
        success: false, 
        message: 'Internal server error', 
        error: error.message 
      }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});
