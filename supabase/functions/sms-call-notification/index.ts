
import { serve } from "https://deno.land/std@0.170.0/http/server.ts";

// CORS headers for cross-origin requests
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Type definitions for the request payload
interface CallRecord {
  id: string;
  call_id: string;
  from_number: string;
  cheslin_phone_number: string;
  call_length?: number;
  transcript?: string;
  summary?: string;
  created_at: string;
}

interface RequestPayload {
  record: CallRecord;
  notification_phone: string;
}

serve(async (req: Request) => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Get Twilio credentials from environment variables
    const TWILIO_ACCOUNT_SID = Deno.env.get("TWILIO_ACCOUNT_SID");
    const TWILIO_AUTH_TOKEN = Deno.env.get("TWILIO_AUTH_TOKEN");
    
    if (!TWILIO_ACCOUNT_SID || !TWILIO_AUTH_TOKEN) {
      console.error("Missing Twilio credentials in environment variables");
      return new Response(
        JSON.stringify({ error: "Missing Twilio credentials" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Add CORS headers to all responses
    const headers = { ...corsHeaders, "Content-Type": "application/json" };
    
    // Parse the request body
    const payload: RequestPayload = await req.json();
    console.log("Received notification request:", JSON.stringify(payload));
    
    // Extract information from the payload
    const { record, notification_phone } = payload;
    
    if (!record || !notification_phone) {
      console.error("Missing required data in payload");
      return new Response(
        JSON.stringify({ error: "Missing required data" }),
        { status: 400, headers }
      );
    }
    
    // Construct the message
    const callTime = new Date(record.created_at).toLocaleString();
    const messageBody = `You received a new call at ${callTime} from ${record.from_number}. Check your Cheslin dashboard for details.`;
    
    console.log(`Sending SMS to ${notification_phone} with message: ${messageBody}`);
    
    // Format data for Twilio API
    const formData = new URLSearchParams();
    formData.append("To", notification_phone);
    formData.append("From", record.cheslin_phone_number); // Use the Cheslin number as the From number
    formData.append("Body", messageBody);
    
    // Call Twilio API directly
    const twilioEndpoint = `https://api.twilio.com/2010-04-01/Accounts/${TWILIO_ACCOUNT_SID}/Messages.json`;
    const credentials = btoa(`${TWILIO_ACCOUNT_SID}:${TWILIO_AUTH_TOKEN}`);
    
    const twilioResponse = await fetch(twilioEndpoint, {
      method: "POST",
      headers: {
        "Authorization": `Basic ${credentials}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: formData,
    });
    
    const twilioData = await twilioResponse.json();
    
    if (!twilioResponse.ok) {
      console.error("Twilio API error:", twilioData);
      return new Response(
        JSON.stringify({ error: "Failed to send SMS", details: twilioData }),
        { status: 500, headers }
      );
    }
    
    console.log("SMS sent successfully:", twilioData.sid);
    
    return new Response(
      JSON.stringify({ 
        success: true, 
        message: "SMS notification sent",
        twilioSid: twilioData.sid
      }),
      { status: 200, headers }
    );
    
  } catch (error) {
    console.error("Error processing SMS notification:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
