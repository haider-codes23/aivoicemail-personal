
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
        task: "You are an AI sales representative for Cheslin. Explain that Cheslin is a AI phone system that can handle customer calls, take bookings, answer questions, and integrate with business software. Ask if they have any questions about how it works or pricing. Keep the conversation brief but informative.",
        reduce_latency: true,
        voice_id: "cooper",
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
