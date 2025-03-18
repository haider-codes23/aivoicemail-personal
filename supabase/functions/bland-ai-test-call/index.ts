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
    const { 
      phoneNumber,
      businessName,
      serviceDescription,
      forwardingPhoneNumber,
      bookingRequiredInfo,
      forwardingConditions,
      supportKeyValuePairs,
      voice,
      language
    } = await req.json();
    
    console.log('Received request to make test call:', phoneNumber);
    console.log('Business name:', businessName);

    // Ensure phone number is in correct format
    if (!phoneNumber || !phoneNumber.startsWith('+')) {
      throw new Error('Invalid phone number format. Must start with +');
    }

    const BLAND_AI_API_KEY = Deno.env.get('BLAND_AI_API_KEY');
    if (!BLAND_AI_API_KEY) {
      throw new Error('BLAND_AI_API_KEY is not set');
    }

    // Convert support key-value pairs to text if it's provided as JSON
    let supportInfoText = "";
    if (supportKeyValuePairs) {
      try {
        // If it's already a string, use it directly
        if (typeof supportKeyValuePairs === 'string') {
          supportInfoText = supportKeyValuePairs;
        } 
        // If it's an array of objects with key/value properties
        else if (Array.isArray(supportKeyValuePairs)) {
          supportInfoText = supportKeyValuePairs
            .map(pair => `${pair.key}: ${pair.value}`)
            .join('\n');
        }
        // If it's a JSON object
        else if (typeof supportKeyValuePairs === 'object') {
          supportInfoText = Object.entries(supportKeyValuePairs)
            .map(([key, value]) => `${key}: ${value}`)
            .join('\n');
        }
      } catch (error) {
        console.error('Error converting support information:', error);
        supportInfoText = JSON.stringify(supportKeyValuePairs);
      }
    }

    // Prepare the request data object
    const requestData = {
      "business name": businessName || "",
      "service/goods description": serviceDescription || "",
      "phone number to forward to": forwardingPhoneNumber || "",
      "information required for booking": bookingRequiredInfo || "",
      "call forwarding conditions": forwardingConditions || "",
      "support information": supportInfoText || "",
      "voice preference": voice || "",
      "language preference": language || ""
    };

    console.log('Prepared request data:', requestData);

    // We'll use the requested voice if it's provided, otherwise default to June
    const selectedVoice = voice || "June";
    
    // Determine the language setting based on the provided language
    // If babel is requested or no language is specified, use babel (multilingual)
    // Otherwise, use the specific language
    const languageSetting = !language || language.toLowerCase() === "babel" ? "babel" : language;

    const response = await fetch('https://api.bland.ai/v1/calls', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${BLAND_AI_API_KEY}`,
      },
      body: JSON.stringify({
        phone_number: phoneNumber,
        voice: selectedVoice,
        wait_for_greeting: false,
        record: true,
        amd: false,
        answered_by_enabled: false,
        noise_cancellation: true,
        interruption_threshold: 100,
        block_interruptions: true,
        max_duration: 12,
        model: "base",
        language: languageSetting,
        background_track: "office",
        endpoint: "https://api.bland.ai",
        voicemail_action: "hangup",
        request_data: requestData,
        pathway_id: "2a707635-fa8b-46c9-808a-f4dc63081918"
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      console.error('Bland AI API error:', error);
      throw new Error(`Bland AI API error: ${error}`);
    }

    const data = await response.json();
    console.log('Bland AI test call initiated:', data);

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
