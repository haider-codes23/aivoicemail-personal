
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // Get the webhook payload
    const webhookData = await req.json();

    // Store raw webhook data first
    const { data: webhookCall, error: webhookError } = await supabaseClient
      .from('webhook_calls')
      .insert({
        call_data: webhookData,
        processed: false
      })
      .select()
      .single();

    if (webhookError) throw webhookError;

    // Process the webhook data to create a call record
    const {
      call_id,
      call_length,
      to: cheslin_phone_number,
      from: from_number,
      created_at,
      variables,
      metadata,
      summary,
      concatenated_transcript: transcript
    } = webhookData;

    // Create the call record
    const { error: callError } = await supabaseClient
      .from('calls')
      .insert({
        call_id,
        cheslin_phone_number,
        from_number,
        call_length,
        created_at,
        transcript,
        summary,
        reservation_success: variables?.reservation_success === "true",
        variables,
        metadata
      });

    if (callError) throw callError;

    // Mark webhook call as processed
    await supabaseClient
      .from('webhook_calls')
      .update({ processed: true })
      .eq('id', webhookCall.id);

    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });

  } catch (error) {
    console.error('Error processing webhook:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
