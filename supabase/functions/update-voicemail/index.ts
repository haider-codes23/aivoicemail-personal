
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const BLAND_AI_API_KEY = Deno.env.get('BLAND_AI_API_KEY');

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
    const { voicemailGreeting, normalVoicemailId, phoneNumber } = await req.json();
    
    if (!voicemailGreeting || !normalVoicemailId || !phoneNumber) {
      console.error('Missing required parameters:', { voicemailGreeting, normalVoicemailId, phoneNumber });
      return new Response(
        JSON.stringify({ error: 'Missing required parameters' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('Updating voicemail with parameters:', { voicemailGreeting, normalVoicemailId, phoneNumber });

    // Construct payload for Bland AI
    const payload = {
      "name": `${phoneNumber} voicemail`,
      "description": "voicemail",
      "nodes": [
        {
          "id": "1",
          "data": {
            "name": "Start",
            "text": voicemailGreeting,
            "isStart": "true",
            "modelOptions": {
              "modelType": "smart",
              "temperature": "0.2",
              "isSMSReturnNode": "false",
              "skipUserResponse": "false",
              "block_interruptions": "false",
              "disableSilenceRepeat": "false"
            }
          },
          "type": "Default"
        },
        {
          "id": "randomnode_1710288752186",
          "data": {
            "name": "End call",
            "prompt": "Do not say anything more. Hang up.",
            "modelOptions": {
              "modelType": "smart",
              "temperature": "0.2",
              "isSMSReturnNode": "false",
              "skipUserResponse": "false",
              "block_interruptions": "false",
              "disableSilenceRepeat": "false"
            }
          },
          "type": "End Call"
        },
        {
          "id": "randomnode_1710288871721",
          "data": {
            "name": "New Node",
            "prompt": "Do not say anything more. Hang up.",
            "modelOptions": {
              "modelType": "smart",
              "temperature": "0.2",
              "isSMSReturnNode": "false",
              "skipUserResponse": "false",
              "block_interruptions": "false",
              "disableSilenceRepeat": "false"
            }
          },
          "type": "End Call"
        },
        {}
      ],
      "edges": [
        {
          "id": "reactflow__edge-1-randomnode_1710288752186",
          "label": "User Responds",
          "source": "1",
          "target": "randomnode_1710288752186"
        },
        {
          "id": "reactflow__edge-1-randomnode_1710288871721",
          "label": "User doesn't respond",
          "source": "1",
          "target": "randomnode_1710288871721"
        }
      ],
      "published_at": new Date().toISOString(),
      "production_version_number": "2"
    };

    // Make request to Bland AI
    const url = `https://api.bland.ai/v1/pathway/${normalVoicemailId}`;
    
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'authorization': BLAND_AI_API_KEY || '',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const blandResponse = await response.json();
    
    if (!response.ok) {
      console.error('Error from Bland AI:', blandResponse);
      return new Response(
        JSON.stringify({ error: 'Failed to update voicemail with Bland AI', details: blandResponse }),
        { status: response.status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('Successfully updated voicemail with Bland AI:', blandResponse);
    
    return new Response(
      JSON.stringify({ success: true, response: blandResponse }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Unexpected error in update-voicemail function:', error);
    
    return new Response(
      JSON.stringify({ error: 'Internal server error', details: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
