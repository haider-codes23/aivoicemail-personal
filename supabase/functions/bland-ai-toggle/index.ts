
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

    const { phoneNumber, pathwayId } = await req.json();

    // Get Bland AI API key from secrets
    const { data: secrets, error: secretError } = await supabaseClient
      .from('secrets')
      .select('value')
      .eq('name', 'BLAND_AI_API_KEY')
      .single();

    if (secretError || !secrets?.value) {
      console.error('Error fetching API key:', secretError);
      throw new Error('Could not retrieve API key');
    }

    // Make request to Bland AI
    console.log(`Updating Bland AI for phone ${phoneNumber} with pathway ${pathwayId}`);
    const response = await fetch(`https://api.bland.ai/v1/inbound/${phoneNumber}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'authorization': secrets.value
      },
      body: JSON.stringify({
        pathway_id: pathwayId
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Bland AI API error:', errorText);
      throw new Error('Failed to update AI status');
    }

    const blandResponse = await response.json();
    console.log('Bland AI response:', blandResponse);

    return new Response(JSON.stringify(blandResponse), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });

  } catch (error) {
    console.error('Error:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
