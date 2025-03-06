
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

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
    const { phoneNumber } = await req.json();
    console.log('Received request to call:', phoneNumber);

    // Ensure phone number is in correct format
    if (!phoneNumber || !phoneNumber.startsWith('+')) {
      throw new Error('Invalid phone number format. Must start with +');
    }

    const BLAND_AI_API_KEY = Deno.env.get('BLAND_AI_API_KEY');
    if (!BLAND_AI_API_KEY) {
      throw new Error('BLAND_AI_API_KEY is not set');
    }

    const response = await fetch('https://api.bland.ai/v1/calls', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${BLAND_AI_API_KEY}`,
      },
      body: JSON.stringify({
        phone_number: phoneNumber,
        pathway_id: 'b3c7c66d-7888-4882-8889-7b842eaa2aaf',
        voice: "70f05206-71ab-4b39-b238-ed1bf17b365a",
        reduce_latency: true,
        temperature: 0.7,
        end_of_speech_timeout: 2,
        wait_for_greeting: false,
        block_interruptions: true,
        noise_cancellation: true,
        background_track: "office",
        timezone: "Europe/London",
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      console.error('Bland AI API error:', error);
      throw new Error(`Bland AI API error: ${error}`);
    }

    const data = await response.json();
    console.log('Bland AI call initiated:', data);

    return new Response(
      JSON.stringify({ success: true, data }),
      { 
        headers: { 
          ...corsHeaders,
          'Content-Type': 'application/json'
        }
      }
    );

  } catch (error) {
    console.error('Error:', error);
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message 
      }),
      { 
        status: 400,
        headers: { 
          ...corsHeaders,
          'Content-Type': 'application/json'
        }
      }
    );
  }
});
