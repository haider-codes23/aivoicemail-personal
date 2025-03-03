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
    console.log(`${req.method} request received with content-type: ${req.headers.get('content-type')}`); // **LOG CONTENT-TYPE RIGHT HERE**

    // Get the raw request body as text first for debugging
    let rawBody = await req.text();
    console.log("Raw request body length:", rawBody.length);
    console.log("Raw request body preview:", rawBody.substring(0, 500));
    
    // More detailed debug logging on special characters
    console.log("First 20 characters (charCodes):", 
      Array.from(rawBody.substring(0, 20)).map(c => `${c}(${c.charCodeAt(0)})`).join(', '));

    let body;
    let notificationPhone; // <----- DECLARE notificationPhone HERE with let
    let callRecord;      // <----- DECLARE callRecord HERE with let
    const contentType = req.headers.get('content-type');

    if (contentType === 'application/json' || contentType?.startsWith('application/json;')) {
      console.log("Content-Type is JSON, attempting JSON parsing");
      // Try to parse as JSON
      try {
        body = JSON.parse(rawBody);
        notificationPhone = body.notification_phone; // ASSIGN value here if JSON
        callRecord = body.record;              // ASSIGN value here if JSON
        console.log("Successfully parsed body as JSON");
        console.log("Parsed body structure:", Object.keys(body));
      } catch (parseError) {
        console.error("Error parsing JSON:", parseError.message);
        return new Response(
          JSON.stringify({ 
            success: false, 
            error: `Invalid JSON in request body: ${parseError.message}`,
            rawBody: rawBody.substring(0, 200) + (rawBody.length > 200 ? '...' : '')
          }),
          { 
            headers: { ...corsHeaders, "Content-Type": "application/json" },
            status: 400
          }
        );
      }

        // Check for record *AFTER* JSON parsing
        if (contentType === 'application/json' || contentType?.startsWith('application/json;')) {
            if (!body.record) {
                console.error("Missing record in JSON request body", body);
                return new Response(
                    JSON.stringify({
                        success: false,
                        error: "No call record provided in request body (JSON)",
                        receivedKeys: Object.keys(body)
                    }),
                    {
                        headers: { ...corsHeaders, "Content-Type": "application/json" },
                        status: 400
                    }
                );
            }
        }


    } else if (contentType === 'application/x-www-form-urlencoded') {
      console.log("Content-Type is URL-encoded, attempting URL-encoded parsing");
      // Parse as URL-encoded
      const params = new URLSearchParams(rawBody);
      notificationPhone = params.get('notification_phone'); // Extract notification_phone // ASSIGN value here if URL-encoded
      console.log("Value of notificationPhone after params.get('notification_phone'):", notificationPhone); // <--- ADD THIS LOGGING HERE
      callRecord = null; // Initialize callRecord to null for URL-encoded requests as it might not be present
      const recordParam = params.get('record'); // Try to get record as well

      if (recordParam) {
        try {
          callRecord = JSON.parse(recordParam); // If record is provided, try to parse it as JSON // ASSIGN value here if URL-encoded and record is parsed
          body = { record: callRecord, notification_phone: notificationPhone }; // Reconstruct body
          console.log("Parsed URL-encoded data with record as JSON");
        } catch (jsonError) {
          console.warn("Record parameter in URL-encoded body was not valid JSON, proceeding without record parsing");
          callRecord = null; // If parsing fails, set callRecord to null or handle appropriately // ASSIGN value here if URL-encoded, record parsing fails.
          body = { notification_phone: notificationPhone }; // Body without record, just notification phone
        }
      } else {
        body = { notification_phone: notificationPhone }; // Body with only notification phone
      }


      if (!notificationPhone) {
        console.error("Missing notification_phone in URL-encoded body");
        return new Response(
          JSON.stringify({
            success: false,
            error: "Missing notification_phone in URL-encoded request body"
          }),
          {
            headers: { ...corsHeaders, "Content-Type": "application/json" },
            status: 400
          }
        );
      }
      console.log("Successfully parsed URL-encoded body, extracted notificationPhone");


    } else {
      console.error(`Unexpected Content-Type: ${contentType}. Expecting application/json or application/x-www-form-urlencoded`);
      return new Response(
        JSON.stringify({
          success: false,
          error: `Unsupported Content-Type: ${contentType}.  Please send request with application/json or application/x-www-form-urlencoded`
        }),
        {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 400
        }
      );
    }


    // If body is still not parsed at this point, or is not an object, handle error
    if (!body || typeof body !== 'object') {
      console.error("Failed to parse request body into a valid object");
      return new Response(
        JSON.stringify({ 
          success: false, 
          error: "Invalid request format: Could not parse request body",
          contentType: contentType,
          rawBody: rawBody.substring(0, 200) + (rawBody.length > 200 ? '...' : '')
        }),
        { 
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 400
        }
      );
    }


    // Check that we received required fields (now checked *after* content-type specific parsing)
    if (contentType === 'application/json' || contentType?.startsWith('application/json;')) {
      // `body.record` check is already done *within* the JSON block now
    } else if (contentType === 'application/x-www-form-urlencoded') {
        // For URL-encoded, 'record' is optional, notificationPhone is mandatory - already checked earlier in this block
    }


    // Extract call information and notification number - notificationPhone is already extracted for URL-encoded
    if (contentType === 'application/json' || contentType?.startsWith('application/json;')) {
      notificationPhone = body.notification_phone; // Extract for JSON content type if not already extracted from URL-encoded
    }


    console.log("Extracted callRecord:", typeof callRecord, callRecord ? Object.keys(callRecord) : null);
    console.log("Extracted notificationPhone:", notificationPhone);


    if (!notificationPhone) { // Check notification phone for both types now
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

    // Check callRecord *only if it's actually parsed and expected*
    if (callRecord) { // Now just check if callRecord exists (could be from JSON or URL-encoded)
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
    }


    console.log(`Processing notification for call ${callRecord?.id || 'no-record-id'} to ${notificationPhone}`);

    // Create a simple message with call details
    const message = `New call received from ${callRecord?.from_number || 'unknown number'}. ` +
      `Duration: ${formatDuration(callRecord?.call_length || 0)}. ` +
      `Booking made: ${callRecord?.reservation_success ? 'Yes' : 'No'}`;
      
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
