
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
    console.log('Received request to make test call');
    
    let requestBody;
    try {
      requestBody = await req.json();
      console.log('Successfully parsed request body:', JSON.stringify(requestBody));
    } catch (error) {
      console.error('Failed to parse request body:', error);
      throw new Error('Invalid request body - could not parse JSON');
    }
    
    const { 
      phoneNumber,
      businessName,
      serviceDescription,
      forwardingPhoneNumber,
      bookingRequiredInfo,
      forwardingConditions,
      supportKeyValuePairs,
      canSpeakDifferentLanguage,
      voice = 'Sarah',
      language = 'English'
    } = requestBody;
    
    console.log('Request details:', {
      phoneNumber,
      businessName: businessName || '[not provided]',
      serviceDescription: serviceDescription || '[not provided]',
      canSpeakDifferentLanguage: canSpeakDifferentLanguage || false,
      voice,
      language
    });

    // Ensure phone number is in correct format
    if (!phoneNumber) {
      console.error('Missing phone number');
      return new Response(
        JSON.stringify({ 
          success: false, 
          error: 'Phone number is required' 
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
    
    if (!phoneNumber.startsWith('+')) {
      console.error('Invalid phone number format:', phoneNumber);
      return new Response(
        JSON.stringify({ 
          success: false, 
          error: 'Invalid phone number format. Must start with +' 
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

    const BLAND_AI_API_KEY = Deno.env.get('BLAND_AI_API_KEY');
    if (!BLAND_AI_API_KEY) {
      console.error('BLAND_AI_API_KEY is not set in environment variables');
      return new Response(
        JSON.stringify({ 
          success: false, 
          error: 'Server configuration error: BLAND_AI_API_KEY is not set' 
        }),
        { 
          status: 500,
          headers: { 
            ...corsHeaders,
            'Content-Type': 'application/json'
          }
        }
      );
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
      "can speak different language": canSpeakDifferentLanguage ? "true" : "false"
    };

    console.log('Prepared request data:', requestData);

    // Use the provided voice or default to Sarah
    const selectedVoice = voice || "Sarah";
    
    // Use babel language setting (multilingual) if speaking different languages is enabled
    const languageSetting = canSpeakDifferentLanguage ? "babel" : (language || "English");

    console.log('Making API call to Bland AI with voice:', selectedVoice, 'and language:', languageSetting);
    
    // Prepare API request body
    const apiRequestBody = {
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
    };
    
    console.log('Sending request to Bland AI API...');
    
    try {
      const response = await fetch('https://api.bland.ai/v1/calls', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${BLAND_AI_API_KEY}`,
        },
        body: JSON.stringify(apiRequestBody),
      });

      const responseText = await response.text();
      console.log('Bland AI API response status:', response.status);
      console.log('Bland AI API response text:', responseText);
      
      let data;
      try {
        data = JSON.parse(responseText);
      } catch (e) {
        console.error('Error parsing Bland AI response:', e);
        return new Response(
          JSON.stringify({ 
            success: false, 
            error: `Invalid response from Bland AI: ${responseText}` 
          }),
          { 
            status: 502,
            headers: { 
              ...corsHeaders,
              'Content-Type': 'application/json'
            }
          }
        );
      }

      if (!response.ok) {
        console.error('Bland AI API error:', data);
        return new Response(
          JSON.stringify({ 
            success: false, 
            error: `Bland AI API error: ${data.error || data.message || JSON.stringify(data)}` 
          }),
          { 
            status: 502,
            headers: { 
              ...corsHeaders,
              'Content-Type': 'application/json'
            }
          }
        );
      }

      console.log('Test call initiated successfully:', data);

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
      console.error('Error making API request to Bland AI:', error);
      return new Response(
        JSON.stringify({ 
          success: false, 
          error: `Failed to connect to Bland AI: ${error.message}` 
        }),
        { 
          status: 503,
          headers: { 
            ...corsHeaders,
            'Content-Type': 'application/json'
          }
        }
      );
    }

  } catch (error) {
    console.error('Error in bland-ai-test-call function:', error);
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message || 'An unexpected error occurred' 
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
