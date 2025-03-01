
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
    console.log('Received webhook request');
    
    const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
    
    const supabaseClient = createClient(supabaseUrl, supabaseServiceKey);

    // Get the webhook payload
    const webhookData = await req.json();
    console.log('Webhook data received:', JSON.stringify(webhookData));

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
      console.error('Error storing webhook data:', webhookError);
      throw webhookError;
    }

    console.log('Webhook data stored with ID:', webhookCall.id);

    try {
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

      // Create the call record without any references to credits_remaining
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
        // Don't throw here, just log the error and continue
        // Mark webhook as partially processed
        await supabaseClient
          .from('webhook_calls')
          .update({ processed: false })
          .eq('id', webhookCall.id);
          
        console.log('Failed to process webhook completely');
        
        return new Response(
          JSON.stringify({ 
            success: true, 
            warning: "Webhook stored but call record creation failed",
            error: callError 
          }),
          {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 202, // Accepted but with issues
          }
        );
      }

      console.log('Call record created successfully');

      // Mark webhook call as processed
      await supabaseClient
        .from('webhook_calls')
        .update({ processed: true })
        .eq('id', webhookCall.id);

      console.log('Webhook marked as processed');

    } catch (callProcessingError) {
      console.error('Error processing call data:', callProcessingError);
      // Don't mark as processed, but still return success for the webhook
      return new Response(
        JSON.stringify({ 
          success: true, 
          message: "Webhook stored but processing failed",
          error: callProcessingError.message 
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 202, // Accepted but with issues
        }
      );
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
