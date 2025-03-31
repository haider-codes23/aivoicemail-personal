
// Follow this setup guide to integrate the Deno runtime into your application:
// https://docs.supabase.com/reference/javascript/installing-and-importing#deno-runtime

import { serve } from "https://deno.land/std@0.177.0/http/server.ts"

// Define CORS headers for cross-origin requests
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

// Simple Twilio SMS service implementation
class TwilioService {
  private accountSid: string;
  private authToken: string;

  constructor() {
    this.accountSid = Deno.env.get("TWILIO_ACCOUNT_SID") || "";
    this.authToken = Deno.env.get("TWILIO_AUTH_TOKEN") || "";
  }

  async sendSms(to: string, fromPhoneNumber: string, message: string) {
    console.log(`Sending SMS to ${to} from ${fromPhoneNumber}: ${message}`);
    
    if (!this.accountSid || !this.authToken) {
      throw new Error("Twilio credentials not configured");
    }

    const formData = new URLSearchParams();
    formData.append("To", to);
    formData.append("From", fromPhoneNumber);
    formData.append("Body", message);

    try {
      const response = await fetch(
        `https://api.twilio.com/2010-04-01/Accounts/${this.accountSid}/Messages.json`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
            "Authorization": `Basic ${btoa(`${this.accountSid}:${this.authToken}`)}`,
          },
          body: formData.toString(),
        }
      );

      const result = await response.json();
      console.log("Twilio API response:", result);
      
      if (!response.ok) {
        throw new Error(`Twilio API error: ${result.message || JSON.stringify(result)}`);
      }

      return result;
    } catch (error) {
      console.error("Error sending SMS:", error);
      throw error;
    }
  }
}

// Create a Twilio service instance
const twilioService = new TwilioService();

console.log("SMS call notification function loaded");

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Log request details for debugging
    console.log(`${req.method} request received`);
    console.log("Content-Type:", req.headers.get('content-type'));

    // Extract the request payload based on content type
    let payload;
    const contentType = req.headers.get('content-type');
    
    if (contentType === 'application/json' || contentType?.startsWith('application/json')) {
      const rawBody = await req.text();
      console.log("Raw JSON payload:", rawBody.substring(0, 200) + "...");
      
      try {
        payload = JSON.parse(rawBody);
      } catch (e) {
        console.error("Failed to parse JSON payload:", e);
        return new Response(
          JSON.stringify({ success: false, error: "Invalid JSON payload" }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 400 }
        );
      }
    } else if (contentType === 'application/x-www-form-urlencoded') {
      const formData = await req.formData();
      payload = {};
      for (const [key, value] of formData.entries()) {
        payload[key] = value;
      }
    } else {
      return new Response(
        JSON.stringify({ 
          success: false, 
          error: `Unsupported content type: ${contentType}. Expected application/json or application/x-www-form-urlencoded` 
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 400 }
      );
    }
    
    console.log("Parsed payload:", JSON.stringify(payload).substring(0, 500) + "...");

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

    // Fetch the Cheslin phone number to use as the "from" number
    const cheslinPhoneNumber = callRecord.cheslin_phone_number;
    
    if (!cheslinPhoneNumber) {
      console.error("No Cheslin phone number in call record");
      return new Response(
        JSON.stringify({ success: false, error: "No Cheslin phone number found in call record" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 400 }
      );
    }

    console.log(`Processing notification from ${cheslinPhoneNumber} to ${notificationPhone}`);

    // Create a simple message with call details
    const message = `New call received from ${callRecord.from_number || 'unknown number'}. ` +
      `Duration: ${formatDuration(callRecord.call_length || 0)}. ` +
      `Booking made: ${callRecord.reservation_success ? 'Yes' : 'No'}`;
      
    console.log(`Sending message: ${message}`);

    // Send the SMS
    const result = await twilioService.sendSms(notificationPhone, cheslinPhoneNumber, message);
    
    // Return success response
    return new Response(
      JSON.stringify({ success: true, result }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200 }
    );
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

// Helper function to format duration in minutes to a readable format
function formatDuration(minutes: number): string {
  if (!minutes) return '0m';
  
  const wholeMinutes = Math.floor(minutes);
  const remainingSeconds = Math.round((minutes - wholeMinutes) * 60);
  
  if (wholeMinutes === 0) {
    return `${remainingSeconds}s`;
  } else if (remainingSeconds === 0) {
    return `${wholeMinutes}m`;
  } else {
    return `${wholeMinutes}m ${remainingSeconds}s`;
  }
}
