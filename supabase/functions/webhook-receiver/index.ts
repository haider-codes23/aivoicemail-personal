
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { corsHeaders } from "./utils/corsHeaders.ts";
import { processWebhook } from "./controllers/webhookController.ts";

console.log('🚀 Webhook receiver function starting...');
console.log('🔍 DIAGNOSTIC: Environment check - SUPABASE_URL available:', !!Deno.env.get('SUPABASE_URL'));
console.log('🔍 DIAGNOSTIC: Environment check - SUPABASE_SERVICE_ROLE_KEY available:', !!Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'));

serve(async (req) => {
  try {
    // Handle CORS preflight requests
    if (req.method === 'OPTIONS') {
      console.log('🔍 DIAGNOSTIC: Handling CORS preflight request');
      return new Response(null, { headers: corsHeaders });
    }
    
    // Log the endpoint being called and request details
    console.log(`🔍 DIAGNOSTIC: Processing ${req.method} request to ${new URL(req.url).pathname}`);
    console.log('🔍 DIAGNOSTIC: Request headers:', JSON.stringify(Object.fromEntries([...req.headers])));
    
    // Process the webhook request with enhanced logging
    try {
      return await processWebhook(req);
    } catch (processingError) {
      console.error('🚨 CRITICAL ERROR: Error in processWebhook:', processingError.message);
      console.error('Stack trace:', processingError.stack);
      
      return new Response(
        JSON.stringify({ 
          success: false, 
          message: 'Error processing webhook', 
          error: processingError.message,
          stack: processingError.stack
        }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }
  } catch (error) {
    console.error('🚨 CRITICAL ERROR: Unhandled exception in webhook-receiver:', error.message);
    console.error('Stack trace:', error.stack);
    
    return new Response(
      JSON.stringify({ 
        success: false, 
        message: 'Internal server error', 
        error: error.message,
        stack: error.stack
      }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});
