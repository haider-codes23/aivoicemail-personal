
import { serve } from "https://deno.land/std@0.170.0/http/server.ts";

// CORS headers for cross-origin requests
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req: Request) => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Extract parameters from request
    const { phoneNumber, cheslinNumber, message } = await req.json();
    
    if (!phoneNumber || !cheslinNumber) {
      return new Response(
        JSON.stringify({ success: false, error: "Missing required parameters: phoneNumber and cheslinNumber" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }
    
    // Call the SMS notification function directly
    const smsResponse = await fetch(
      "https://nbilomktthuilfrrvokw.supabase.co/functions/v1/sms-call-notification", 
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")}`,
        },
        body: JSON.stringify({
          record: {
            id: "test-" + Date.now(),
            call_id: "test-call",
            from_number: "+12223334444",
            cheslin_phone_number: cheslinNumber,
            created_at: new Date().toISOString(),
          },
          notification_phone: phoneNumber,
          message: message || "This is a test SMS from Cheslin"
        }),
      }
    );
    
    // Parse and return the response
    const result = await smsResponse.json();
    
    return new Response(
      JSON.stringify({
        success: smsResponse.ok,
        result: result,
        status: smsResponse.status
      }),
      { 
        status: smsResponse.ok ? 200 : 500, 
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      }
    );
    
  } catch (error) {
    console.error("Error in test SMS function:", error);
    return new Response(
      JSON.stringify({ success: false, error: error.message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
