
// Follow this setup guide to integrate the Deno runtime with Supabase
// https://supabase.com/docs/guides/functions/connect-to-supabase

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // Parse webhook payload
    const payload = await req.json();
    
    console.log("Webhook payload received:", JSON.stringify(payload));

    // Store the raw webhook data
    const { data: webhookData, error: webhookError } = await supabaseAdmin
      .from('webhook_calls')
      .insert({
        call_data: payload,
        processed: false
      })
      .select();

    if (webhookError) {
      console.error("Error storing webhook data:", webhookError);
      throw webhookError;
    }

    // Extract call details from the payload
    const callId = payload.call_id;
    const callLength = payload.call_length || 0;
    const fromNumber = payload.from_number;
    const transcript = payload.transcript || "";
    const summary = payload.summary || "";
    const cheslinPhoneNumber = payload.to_number;
    const metadata = payload.metadata || {};
    const variables = payload.variables || {};
    const reservationSuccess = variables.reservation_success === "true" || false;

    // Store call in database
    const { data: callData, error: callError } = await supabaseAdmin
      .from('calls')
      .insert({
        call_id: callId,
        from_number: fromNumber,
        call_length: callLength,
        transcript: transcript,
        summary: summary,
        cheslin_phone_number: cheslinPhoneNumber,
        metadata: metadata,
        variables: variables,
        reservation_success: reservationSuccess,
        created_at: new Date().toISOString()
      })
      .select();

    if (callError) {
      console.error("Error storing call data:", callError);
      throw callError;
    }

    // Get user ID from the cheslin phone number
    const { data: userSettings, error: userError } = await supabaseAdmin
      .from('user_settings')
      .select('user_id, stripe_subscription_id')
      .eq('cheslin_phone_number', cheslinPhoneNumber)
      .single();

    if (userError) {
      console.error("Error finding user:", userError);
      // Continue without user - it will be linked by the database trigger
    }

    // Mark webhook as processed
    await supabaseAdmin
      .from('webhook_calls')
      .update({ processed: true })
      .eq('id', webhookData[0].id);

    // If the user has a Stripe subscription, report usage to Stripe
    if (userSettings?.user_id && userSettings?.stripe_subscription_id && callData) {
      try {
        // Report usage to Stripe
        const response = await fetch(`${Deno.env.get('SUPABASE_URL')}/functions/v1/stripe`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${Deno.env.get('SUPABASE_ANON_KEY')}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            action: 'reportUsage',
            userId: userSettings.user_id,
            callId: callData[0].id,
            callLength: callLength
          })
        });

        if (!response.ok) {
          const errorData = await response.json();
          console.error("Error reporting usage to Stripe:", errorData);
        } else {
          console.log("Successfully reported usage to Stripe");
        }
      } catch (stripeError) {
        console.error("Error reporting usage to Stripe:", stripeError);
      }
    }

    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });
  } catch (error) {
    console.error("Error processing webhook:", error);
    
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500,
    });
  }
});
