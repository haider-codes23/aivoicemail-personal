
import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
import { sendTwilioSms, formatSmsMessage } from "./services/twilioService.ts";
import { createSupabaseClient } from "./utils/supabaseClient.ts";
import { processCall } from "./handlers/callProcessor.ts";

// Define CORS headers for cross-origin requests
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

console.log("SMS notification function loaded");

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Log request details for debugging
    console.log(`${req.method} request received to SMS notification function`);
    console.log(`Request URL: ${req.url}`);
    console.log(`Content-Type: ${req.headers.get('content-type') || 'not specified'}`);
    
    // Extract the request payload
    let payload;
    try {
      const contentType = req.headers.get('content-type') || '';
      const rawBody = await req.text();
      console.log("Raw request body:", rawBody.substring(0, 500) + (rawBody.length > 500 ? "..." : ""));
      
      if (contentType.includes('application/json')) {
        // Handle JSON content
        payload = JSON.parse(rawBody);
      } else if (contentType.includes('application/x-www-form-urlencoded')) {
        // Handle form-urlencoded content (convert to object)
        const formData = new URLSearchParams(rawBody);
        payload = Object.fromEntries(formData);
      } else {
        // Try to parse as JSON first as fallback
        try {
          payload = JSON.parse(rawBody);
        } catch (parseError) {
          // If JSON parsing fails, try form-urlencoded as second fallback
          try {
            const formData = new URLSearchParams(rawBody);
            payload = Object.fromEntries(formData);
          } catch (formError) {
            throw new Error(`Unsupported content type: ${contentType}`);
          }
        }
      }
    } catch (e) {
      console.error("Failed to parse payload:", e);
      return new Response(
        JSON.stringify({ success: false, error: "Invalid payload", details: e.message }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 400 }
      );
    }
    
    console.log("Parsed payload:", JSON.stringify(payload, null, 2));

    // Create Supabase client for database operations if needed
    const supabase = createSupabaseClient();

    // Extract required data from payload
    const notificationPhone = payload.notification_phone;
    const callRecord = payload.record;
    
    if (!notificationPhone) {
      console.error("No notification phone provided");
      return new Response(
        JSON.stringify({ success: false, error: "No notification phone number provided" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 400 }
      );
    }

    if (!callRecord) {
      console.error("No call record provided");
      return new Response(
        JSON.stringify({ success: false, error: "No call record provided" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 400 }
      );
    }

    // Process the call record
    const processedCall = await processCall(supabase, callRecord);
    if (!processedCall) {
      console.error("Failed to process call record");
      return new Response(
        JSON.stringify({ success: false, error: "Failed to process call record" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 }
      );
    }

    // Format the SMS message with call information
    const message = formatSmsMessage(processedCall);
    console.log(`Sending message: ${message}`);
    console.log(`From: ${processedCall.cheslin_phone_number}`);
    console.log(`To: ${notificationPhone}`);

    // Send the SMS via Twilio
    try {
      const result = await sendTwilioSms(
        processedCall.cheslin_phone_number,
        notificationPhone,
        message
      );
      
      console.log("SMS sent successfully:", JSON.stringify(result));

      // Return success response
      return new Response(
        JSON.stringify({ success: true, message: "SMS sent successfully", sid: result.sid }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200 }
      );
    } catch (smsError) {
      console.error(`Error sending SMS: ${smsError.message}`);
      return new Response(
        JSON.stringify({ success: false, error: smsError.message }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 }
      );
    }
  } catch (error) {
    console.error(`Error in SMS notification function: ${error.message}`);
    console.error(error.stack || "No stack trace available");
    
    // Return error response
    return new Response(
      JSON.stringify({ success: false, error: error.message }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 }
    );
  }
});
