
// Follow this setup guide to integrate the Deno runtime into your application:
// https://docs.supabase.com/reference/javascript/installing-and-importing#deno-runtime

import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.31.0";

// Initialize Twilio client
import { Twilio } from "https://esm.sh/twilio@4.19.0";

// Get secrets
const TWILIO_ACCOUNT_SID = Deno.env.get("TWILIO_ACCOUNT_SID") || "";
const TWILIO_AUTH_TOKEN = Deno.env.get("TWILIO_AUTH_TOKEN") || "";
const SUPABASE_URL = Deno.env.get("SUPABASE_URL") || "";
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";

const twilioClient = new Twilio(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN);
const supabaseClient = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

// Define CORS headers
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Main function to format and send the SMS
async function sendSmsNotification(record, notificationNumber) {
  // Validate inputs
  if (!record) {
    throw new Error("Missing call record data");
  }
  
  if (!notificationNumber) {
    throw new Error("Missing notification phone number");
  }
  
  console.log("Sending SMS to", notificationNumber, "for call ID", record.id);
  
  // Format the call details
  const callDate = new Date(record.created_at).toLocaleString();
  const callLength = record.call_length ? `${record.call_length.toFixed(1)} min` : "Unknown duration";
  const fromNumber = record.from_number || "Unknown caller";
  
  // Create a truncated version of the summary for the SMS
  const summaryLength = 200;
  const summaryText = record.summary 
    ? record.summary.length > summaryLength 
      ? record.summary.substring(0, summaryLength) + "..." 
      : record.summary
    : "No summary available";
  
  // Format the SMS message
  const message = `New call received on ${callDate} from ${fromNumber} (${callLength}).\n\nSummary: ${summaryText}`;
  
  try {
    // Send the SMS using Twilio
    const result = await twilioClient.messages.create({
      body: message,
      to: notificationNumber,
      from: "+18449811817", // Twilio number
    });
    
    console.log("SMS sent successfully, SID:", result.sid);
    
    return {
      success: true,
      result: {
        sid: result.sid,
        status: result.status,
      },
    };
  } catch (error) {
    console.error("Error sending SMS:", error);
    throw error;
  }
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, {
      headers: corsHeaders,
    });
  }

  try {
    // Log basic request information for debugging
    console.log(`${req.method} request received`);
    
    // Get the raw request body as text first for debugging
    let rawBody = await req.text();
    console.log("Raw request body:", rawBody);

    // Try to parse as JSON, with better error handling
    let body;
    try {
      body = JSON.parse(rawBody);
      console.log("Successfully parsed request body");
    } catch (parseError) {
      console.error("Error parsing JSON:", parseError.message);
      return new Response(
        JSON.stringify({ 
          success: false, 
          error: `Invalid JSON in request body: ${parseError.message}`,
          rawBody: rawBody.substring(0, 100) + (rawBody.length > 100 ? '...' : '')
        }),
        { 
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 400
        }
      );
    }

    // Extract the required data from the parsed body
    const record = body.record;
    const notificationPhone = body.notification_phone;
    
    // Validate the required fields
    if (!record) {
      throw new Error("Missing 'record' field in request body");
    }
    
    if (!notificationPhone) {
      throw new Error("Missing 'notification_phone' field in request body");
    }
    
    // Send the SMS notification
    const result = await sendSmsNotification(record, notificationPhone);
    
    // Return success response
    return new Response(
      JSON.stringify(result),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      }
    );
  } catch (error) {
    // Log the error and return an error response
    console.error("Error processing request:", error);
    
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message || "An unknown error occurred",
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 500,
      }
    );
  }
});
