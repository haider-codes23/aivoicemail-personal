
import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
import twilio from "npm:twilio@4.20.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }
  
  try {
    // Get Twilio credentials from environment variables
    const twilioAccountSid = Deno.env.get("TWILIO_ACCOUNT_SID") || "";
    const twilioAuthToken = Deno.env.get("TWILIO_AUTH_TOKEN") || "";
    
    if (!twilioAccountSid || !twilioAuthToken) {
      console.error("Missing Twilio credentials");
      return new Response(
        JSON.stringify({ 
          success: false, 
          error: "Missing Twilio credentials" 
        }),
        { 
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 500
        }
      );
    }
    
    // Parse request body
    const { phoneNumber, cheslinNumber, message } = await req.json();
    
    if (!phoneNumber || !cheslinNumber) {
      return new Response(
        JSON.stringify({ 
          success: false, 
          error: "Missing required parameters: phoneNumber and cheslinNumber" 
        }),
        { 
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 400
        }
      );
    }
    
    console.log(`Test SMS - Sending to: ${phoneNumber}, From: ${cheslinNumber}`);
    
    // Create Twilio client
    const twilioClient = twilio(twilioAccountSid, twilioAuthToken);
    
    // Send message
    const messageText = message || "This is a test SMS from your Cheslin phone system.";
    
    const result = await twilioClient.messages.create({
      body: messageText,
      to: phoneNumber,
      from: cheslinNumber
    });
    
    console.log("Test SMS sent successfully, SID:", result.sid);
    
    return new Response(
      JSON.stringify({ 
        success: true, 
        result: {
          messageSid: result.sid,
          status: result.status
        }
      }),
      { 
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200
      }
    );
    
  } catch (error) {
    console.error("Error sending test SMS:", error);
    
    return new Response(
      JSON.stringify({ 
        success: false, 
        result: {
          error: error.message || "Unknown error"
        }
      }),
      { 
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 500
      }
    );
  }
});
