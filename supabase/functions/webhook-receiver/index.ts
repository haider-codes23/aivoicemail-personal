
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "@supabase/supabase-js";

console.log("Webhook receiver started");

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Create a Supabase client with the Admin key
const supabaseUrl = Deno.env.get("SUPABASE_URL") || "";
const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
const supabase = createClient(supabaseUrl, supabaseKey);

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    // Get the webhook data
    const webhookData = await req.json();
    console.log("Received webhook data:", JSON.stringify(webhookData, null, 2));

    // Store the raw webhook data first for debugging/audit purposes
    const { data: storedWebhook, error: webhookError } = await supabase
      .from("webhook_calls")
      .insert({
        call_data: webhookData,
        processed: false
      })
      .select()
      .single();

    if (webhookError) {
      console.error("Error storing webhook data:", webhookError);
      return new Response(JSON.stringify({ error: "Error storing webhook data" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 500,
      });
    }

    // Extract required data from the webhook
    try {
      // Extract call details
      const callId = webhookData.id || webhookData.call_id;
      const fromNumber = webhookData.from_number || "";
      const cheslinNumber = webhookData.to_number || "";
      const callLength = webhookData.call_length || 0;
      const transcript = webhookData.transcript || "";
      const summary = webhookData.summary || "";
      
      console.log("Extracted call details:", {
        callId,
        fromNumber,
        cheslinNumber,
        callLength,
        hasTranscript: !!transcript,
        hasSummary: !!summary
      });

      // Create the call record
      const { data: callData, error: callError } = await supabase
        .from("calls")
        .insert({
          call_id: callId,
          from_number: fromNumber,
          cheslin_phone_number: cheslinNumber,
          call_length: callLength,
          transcript: transcript,
          summary: summary
        })
        .select()
        .single();

      if (callError) {
        console.error("Error creating call record:", callError);
        throw callError;
      }

      console.log("Created call record:", callData);

      // Now mark the webhook as processed
      const { error: updateError } = await supabase
        .from("webhook_calls")
        .update({ processed: true })
        .eq("id", storedWebhook.id);

      if (updateError) {
        console.error("Error marking webhook as processed:", updateError);
      }

      return new Response(JSON.stringify({ success: true, call_id: callData.id }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    } catch (error) {
      console.error("Error processing webhook:", error);
      
      // Mark the webhook as failed but still processed
      await supabase
        .from("webhook_calls")
        .update({ 
          processed: true,
          call_data: { 
            ...webhookData, 
            processing_error: error.message || String(error) 
          }
        })
        .eq("id", storedWebhook.id);
        
      return new Response(JSON.stringify({ error: "Error processing webhook: " + error }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 500,
      });
    }
  } catch (error) {
    console.error("Unexpected error:", error);
    return new Response(JSON.stringify({ error: "Internal Server Error" }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
