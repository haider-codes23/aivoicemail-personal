
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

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
    // Initialize Supabase client with service role
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // Parse the webhook payload
    const payload = await req.json();
    
    // Extract relevant data from the payload
    const {
      call_id,
      call_length,
      to,
      from,
      created_at,
      variables,
      metadata,
      summary,
      concatenated_transcript,
    } = payload;

    // Insert the call data into the database
    const { data, error } = await supabaseClient
      .from('calls')
      .insert({
        call_id,
        cheslin_phone_number: to,
        from_number: from,
        call_length,
        created_at,
        transcript: concatenated_transcript,
        summary,
        reservation_success: variables?.reservation_success === "true",
        variables,
        metadata
      });

    if (error) throw error;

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
