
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
    console.log('Webhook-receiver function triggered');
    
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // Get the webhook payload
    const webhookData = await req.json();
    console.log('Received webhook data:', JSON.stringify(webhookData, null, 2));

    // Store raw webhook data first
    const { data: webhookCall, error: webhookError } = await supabaseClient
      .from('webhook_calls')
      .insert({
        call_data: webhookData,
        processed: false
      })
      .select()
      .single();

    if (webhookError) {
      console.error('Error storing webhook call:', webhookError);
      throw webhookError;
    }

    console.log('Stored webhook call with ID:', webhookCall.id);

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

    console.log('Attempting to create call record for:', { call_id, cheslin_phone_number, from_number });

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

    if (callError) {
      console.error('Error creating call record:', callError);
      throw callError;
    }

    console.log('Call record created successfully');

    // Mark webhook call as processed
    const { error: updateError } = await supabaseClient
      .from('webhook_calls')
      .update({ processed: true })
      .eq('id', webhookCall.id);

    if (updateError) {
      console.error('Error marking webhook as processed:', updateError);
      // Continue execution even if this fails
    }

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
