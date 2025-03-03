
import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.31.0";
import { corsHeaders } from "./utils/cors.ts";
import twilio from "npm:twilio@4.20.0";

// Define interfaces
interface CallRecord {
  id: string;
  call_id: string;
  from_number: string;
  call_length: number;
  created_at: string;
  transcript: string;
  summary: string;
  cheslin_phone_number: string;
  user_id: string;
}

interface RequestPayload {
  record: CallRecord;
  notification_phone: string;
  user_id: string;
}

serve(async (req) => {
  console.log("SMS notification function called");
  
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }
  
  try {
    // Get environment variables
    const supabaseUrl = Deno.env.get("SUPABASE_URL") || "";
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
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
    
    // Create Supabase client
    const supabase = createClient(supabaseUrl, supabaseKey);
    
    // Parse request body
    const payload: RequestPayload = await req.json();
    
    if (!payload || !payload.record || !payload.notification_phone) {
      console.error("Invalid payload", payload);
      return new Response(
        JSON.stringify({ 
          success: false, 
          error: "Invalid request payload" 
        }),
        { 
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 400
        }
      );
    }
    
    console.log("Processing call:", payload.record.id);
    
    // Extract call details
    const { from_number, created_at, summary } = payload.record;
    const toNumber = payload.notification_phone;
    
    // Format date
    const callDate = new Date(created_at);
    const formattedDate = callDate.toLocaleString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "numeric",
      hour12: true
    });
    
    // Create Twilio client
    const twilioClient = twilio(twilioAccountSid, twilioAuthToken);
    
    // Prepare message
    const messageBody = `New call received from ${from_number} on ${formattedDate}. Summary: ${summary || "No summary available."}`;
    
    console.log("Sending SMS to:", toNumber);
    console.log("Message:", messageBody);
    
    // Send SMS
    const message = await twilioClient.messages.create({
      body: messageBody,
      to: toNumber,
      from: payload.record.cheslin_phone_number // Use the Cheslin number as the sender
    });
    
    console.log("SMS sent successfully, SID:", message.sid);
    
    return new Response(
      JSON.stringify({ 
        success: true, 
        messageSid: message.sid
      }),
      { 
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200
      }
    );
    
  } catch (error) {
    console.error("Error sending SMS notification:", error);
    
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message || "Unknown error" 
      }),
      { 
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 500
      }
    );
  }
});
