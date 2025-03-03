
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
    this.fromNumber = "+447830374310"; // Twilio number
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
    // Log request details for debugging
    console.log(`${req.method} request received with content-type: ${req.headers.get('content-type')}`);
    
    // Get the raw request body as text first for debugging
    let rawBody = await req.text();
    console.log("Raw request body length:", rawBody.length);
    console.log("Raw request body preview:", rawBody.substring(0, 500));
    
    // More detailed debug logging on special characters
    console.log("First 20 characters (charCodes):", 
      Array.from(rawBody.substring(0, 20)).map(c => `${c}(${c.charCodeAt(0)})`).join(', '));
    
    // Check if we need to clean the request body 
    // Sometimes the body has unexpected characters at the beginning
    if (rawBody.length > 0 && rawBody.charAt(0) !== '{' && rawBody.includes('{')) {
      console.log("Body doesn't start with { but contains JSON - attempting to clean it");
      const jsonStart = rawBody.indexOf('{');
      const jsonEnd = rawBody.lastIndexOf('}');
      
      if (jsonStart !== -1 && jsonEnd !== -1 && jsonEnd > jsonStart) {
        console.log(`Found JSON start at index ${jsonStart} and end at ${jsonEnd}`);
        rawBody = rawBody.substring(jsonStart, jsonEnd + 1);
        console.log("Cleaned raw body:", rawBody.substring(0, 200));
      }
    }
    
    // Try to parse as JSON, with error handling
    let body;
    try {
      body = JSON.parse(rawBody);
      console.log("Successfully parsed body as JSON");
      console.log("Parsed body structure:", Object.keys(body));
    } catch (parseError) {
      console.error("Error parsing JSON:", parseError.message);
      
      // Try different parsing strategies if the initial parse fails
      try {
        // Check if the body is double-stringified
        console.log("Attempting to parse as double-stringified JSON");
        body = JSON.parse(JSON.parse(rawBody));
        console.log("Successfully parsed double-stringified JSON");
      } catch (e) {
        console.error("Failed to parse as double-stringified JSON:", e.message);
        
        try {
          // Check if the body is URL-encoded
          console.log("Attempting to parse as URL-encoded");
          const params = new URLSearchParams(rawBody);
          if (params.has('record') && params.has('notification_phone')) {
            body = {
              record: JSON.parse(params.get('record') || '{}'),
              notification_phone: params.get('notification_phone')
            };
            console.log("Successfully parsed URL-encoded data");
          } else {
            throw new Error("URL-encoded data missing required parameters");
          }
        } catch (e2) {
          console.error("Failed to parse as URL-encoded:", e2.message);
          
          // Return detailed error for debugging
          return new Response(
            JSON.stringify({ 
              success: false, 
              error: `Failed to parse request body: ${parseError.message}`,
              strategies_tried: ["JSON.parse", "double-stringify", "URL-encoded"],
              rawBody: rawBody.substring(0, 200) + (rawBody.length > 200 ? '...' : '')
            }),
            { 
              headers: { ...corsHeaders, "Content-Type": "application/json" },
              status: 400
            }
          );
        }
      }
    }

    // Validate parsed body structure
    if (!body || typeof body !== 'object') {
      console.error("Invalid body format: not an object", body);
      return new Response(
        JSON.stringify({ 
          success: false, 
          error: "Invalid request format: body is not an object",
          received: typeof body
        }),
        { 
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 400
        }
      );
    }

    // Check that we received required fields
    if (!body.record) {
      console.error("Missing record in request body", body);
      return new Response(
        JSON.stringify({ 
          success: false, 
          error: "No call record provided in request body",
          receivedKeys: Object.keys(body)
        }),
        { 
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 400
        }
      );
    }

    // Extract call information and notification number
    const callRecord = body.record;
    const notificationPhone = body.notification_phone;
    
    console.log("Extracted callRecord:", typeof callRecord, callRecord ? Object.keys(callRecord) : null);
    console.log("Extracted notificationPhone:", notificationPhone);
    
    if (!notificationPhone) {
      console.error("No notification phone provided");
      return new Response(
        JSON.stringify({ 
          success: false, 
          error: "No notification phone number provided",
          body: JSON.stringify(body).substring(0, 200)
        }),
        { 
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 400
        }
      );
    }

    if (!callRecord.id || !callRecord.from_number) {
      console.error("Call record missing required fields", callRecord);
      return new Response(
        JSON.stringify({ 
          success: false, 
          error: "Call record missing required fields (id, from_number)",
          callRecord: callRecord ? JSON.stringify(callRecord).substring(0, 200) : null
        }),
        { 
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 400
        }
      );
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
    console.error(error.stack || "No stack trace available");
    
    // Return error response
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message,
        stack: error.stack?.split("\n").slice(0, 3).join("\n") || "No stack trace"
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
