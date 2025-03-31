
import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';

// Define CORS headers for cross-origin requests
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

console.log("Test SMS notification function loaded");

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log("Received test SMS notification request");
    console.log("Headers:", Object.fromEntries(req.headers.entries()));
    
    const rawBody = await req.text();
    console.log("Raw request body:", rawBody);
    
    // Create a sample payload to test the sms-call-notification function
    const testPayload = {
      notification_phone: "+1234567890", // Replace with a real test phone number
      record: {
        id: "test-id",
        call_id: "test-call-id",
        cheslin_phone_number: "+1987654321", // Replace with an actual Cheslin number
        from_number: "+19998887777",
        call_length: 5.5,
        reservation_success: true,
        summary: "Test call summary"
      }
    };
    
    // Call the SMS notification function
    try {
      const response = await fetch(
        "https://nbilomktthuilfrrvokw.supabase.co/functions/v1/sms-call-notification", 
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${Deno.env.get("SUPABASE_ANON_KEY")}`
          },
          body: JSON.stringify(testPayload)
        }
      );
      
      const responseText = await response.text();
      console.log("SMS notification response status:", response.status);
      console.log("SMS notification response:", responseText);
      
      return new Response(
        JSON.stringify({ 
          success: true, 
          message: "Test completed", 
          request: { 
            payload: testPayload,
            raw: rawBody
          },
          smsResponse: {
            status: response.status,
            body: responseText
          }
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    } catch (error) {
      console.error("Error calling SMS notification function:", error);
      return new Response(
        JSON.stringify({ 
          success: false, 
          error: error.message,
          request: rawBody
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 }
      );
    }
  } catch (error) {
    console.error("Error in test function:", error);
    return new Response(
      JSON.stringify({ success: false, error: error.message }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 }
    );
  }
});
