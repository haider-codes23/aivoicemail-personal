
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
    // Get the API key directly from environment variables
    const apiKey = Deno.env.get('BLAND_AI_API_KEY');
    if (!apiKey) {
      console.error('BLAND_AI_API_KEY not found in environment variables');
      throw new Error('API key not configured');
    }

    const { phoneNumber, pathwayId } = await req.json();
    
    if (!phoneNumber) {
      console.error('No phone number provided in request');
      throw new Error('Phone number is required');
    }

    // Ensure phone number starts with + if it doesn't already
    const formattedPhone = phoneNumber.startsWith('+') ? phoneNumber : `+${phoneNumber}`;
    
    console.log('Making request to Bland AI:', {
      originalPhone: phoneNumber,
      formattedPhone,
      pathwayId,
      hasApiKey: !!apiKey
    });

    // Make request to Bland AI
    const url = `https://api.bland.ai/v1/inbound/${formattedPhone}`;
    console.log('Request URL:', url);

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'authorization': apiKey
      },
      body: JSON.stringify({
        pathway_id: pathwayId,
        block_interruptions: true,
        background_track: "office",
        voice: "Bonnie",
        webhook: "https://nbilomktthuilfrrvokw.supabase.co/functions/v1/webhook-receiver",
        language: "babel"
      })
    });

    const responseText = await response.text();
    console.log('Bland AI raw response:', responseText);

    if (!response.ok) {
      console.error('Bland AI API error:', responseText);
      throw new Error(`Failed to update AI status: ${responseText}`);
    }

    let parsedResponse;
    try {
      parsedResponse = JSON.parse(responseText);
    } catch (e) {
      console.error('Failed to parse response:', e);
      throw new Error('Invalid response from Bland AI');
    }

    console.log('Parsed response:', parsedResponse);

    return new Response(JSON.stringify(parsedResponse), {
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
