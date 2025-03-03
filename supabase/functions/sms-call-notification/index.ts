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
  private fromNumber: string;

  constructor() {
    this.accountSid = Deno.env.get("TWILIO_ACCOUNT_SID") || "";
    this.authToken = Deno.env.get("TWILIO_AUTH_TOKEN") || "";
    this.fromNumber = "+18449212526"; // Twilio number
  }

  async sendSms(to: string, message: string) {
    console.log(`Sending SMS to ${to}: ${message}`);
    
    if (!this.accountSid || !this.authToken) {
      throw new Error("Twilio credentials not configured");
    }

    const formData = new URLSearchParams();
    formData.append("To", to);
    formData.append("From", this.fromNumber);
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
    // Log detailed request information for debugging
    console.log(`${req.method} request received`);
    console.log("Headers:", JSON.stringify(Object.fromEntries(req.headers.entries()), null, 2));
    
    // Get the raw request body as text first for debugging
    let rawBody = await req.text();
    console.log("Raw request body:", rawBody);

    // Check if the body is empty
    if (!rawBody || rawBody.trim() === '') {
      throw new Error("Request body is empty");
    }
    
    // Fix for potential header Content-Type issues
    // Sometimes the body might be directly sent as JSON object string
    // Other times it might be wrapped as {"record": {...}, "notification_phone": "..."}
    let body;
    try {
      body = JSON.parse(rawBody);
      console.log("Successfully parsed JSON body:", JSON.stringify(body, null, 2));
    } catch (parseError) {
      console.error("JSON parse error:", parseError);
      
      // If parsing fails, try to check if we're receiving a malformed string
      // Sometimes we might be receiving: notification_phone=+123456789&record={...}
      if (rawBody.includes('notification_phone=') && rawBody.includes('record=')) {
        // This looks like URL-encoded form data, let's try to parse it
        console.log("Detected URL-encoded form data, attempting to parse");
        
        const params = new URLSearchParams(rawBody);
        const notificationPhone = params.get('notification_phone');
        const recordStr = params.get('record');
        
        if (notificationPhone && recordStr) {
          try {
            const record = JSON.parse(recordStr);
            body = {
              notification_phone: notificationPhone,
              record: record
            };
            console.log("Successfully parsed form data:", JSON.stringify(body, null, 2));
          } catch (recordParseError) {
            console.error("Failed to parse record JSON from form data:", recordParseError);
            throw new Error(`Invalid JSON in 'record' parameter: ${recordParseError.message}`);
          }
        } else {
          throw new Error("Missing required parameters in form data");
        }
      } else {
        // If it's not form data either, rethrow the original error
        throw new Error(`Invalid JSON in request body: ${parseError.message}`);
      }
    }

    // Check that we received required fields
    if (!body.record) {
      throw new Error("No call record provided in request body");
    }

    // Extract call information and notification number
    const callRecord = body.record;
    const notificationPhone = body.notification_phone;
    
    if (!notificationPhone) {
      throw new Error("No notification phone number provided");
    }

    if (!callRecord.id || !callRecord.from_number) {
      throw new Error("Call record missing required fields (id, from_number)");
    }

    console.log(`Processing notification for call ${callRecord.id} to ${notificationPhone}`);
    
    // Create a simple message with call details
    const message = `New call received from ${callRecord.from_number}. ` +
      `Duration: ${formatDuration(callRecord.call_length || 0)}. ` +
      `Booking made: ${callRecord.reservation_success ? 'Yes' : 'No'}`;
      
    console.log(`Sending message: ${message}`);

    // Send the SMS
    const result = await twilioService.sendSms(notificationPhone, message);
    
    // Return success response
    return new Response(
      JSON.stringify({ success: true, result }),
      { 
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200
      }
    );
  } catch (error) {
    console.error(`Error in SMS notification function: ${error.message}`);
    
    // Return error response
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message 
      }),
      { 
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 400
      }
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
