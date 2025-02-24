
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
        task: `You are an AI sales representative for Cheslin. Start by introducing yourself as Cheslin's AI assistant.
        
        Explain that Cheslin is an AI phone system that can handle all customer calls 24/7, take bookings, answer questions, collect info & send it to your CRM, etc.
        
        If they ask about pricing: Plans start at $299/month which includes unlimited calls & integrations.
        
        Ask if they would be interested in seeing a demo of how Cheslin works with their business phone line.`,
        reduce_latency: true,
        voice_id: "chris", // Use a professional male voice
        temperature: 0.7, // Balance between creativity and consistency
        end_of_speech_timeout: 2, // Keep the conversation flowing naturally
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
