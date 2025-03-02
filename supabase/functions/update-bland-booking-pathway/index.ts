
import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
import * as postgres from "https://deno.land/x/postgres@v0.14.0/mod.ts";

// Define CORS headers
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface RequestBody {
  userId: string;
  serviceDescription: string;
  requiredInfo: string;
  openingHours: string;
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body: RequestBody = await req.json();
    const { userId, serviceDescription, requiredInfo, openingHours } = body;

    if (!userId) {
      return new Response(JSON.stringify({ error: 'Missing user ID' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Connect to the database
    const databaseUrl = Deno.env.get('SUPABASE_DB_URL')!;
    const pool = new postgres.Pool(databaseUrl, 3, true);
    const connection = await pool.connect();

    try {
      // Get user settings including Bland AI pathway ID and phone number
      const result = await connection.queryObject`
        SELECT pathway_id, cheslin_phone_number, basic_knowledgebase_id, basic_capabilities_greeting
        FROM public.user_settings
        WHERE user_id = ${userId}
      `;

      if (result.rows.length === 0) {
        return new Response(JSON.stringify({ error: 'User settings not found' }), {
          status: 404,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      const userSettings = result.rows[0];
      console.log('Found user settings:', userSettings);

      if (!userSettings.pathway_id) {
        return new Response(JSON.stringify({ error: 'No pathway ID found for user' }), {
          status: 404,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      // Construct the Bland AI API URL
      const apiUrl = `https://api.bland.ai/v1/pathways/${userSettings.pathway_id}`;
      console.log(`Updating Bland AI pathway at: ${apiUrl}`);

      // Define the payload for updating the pathway
      const payload = {
        "name": `${userSettings.cheslin_phone_number} main pathway`,
        "description": "",
        "nodes": [
          {
            "id": "1",
            "data": {
              "name": "Start",
              "prompt": "==== Context ====\nAt this step, we are initiating the conversation with the customer. Here is a description of the services that our business provides: ${serviceDescription}. Your opening hours are ${openingHours}.\n==== Instructions ====\nWe need to greet them warmly and offer assistance in a friendly and casual manner. Think of how you'd naturally start a phone conversation with someone who just called in.\nBegin with a simple greeting: '${userSettings.basic_capabilities_greeting}'\n==== Tone, Style and language ====\nSpeak to the customer in whatever language they speak to you in, or ask for. Avoid using overly formal language or lengthy introductions. We want to make the customer feel comfortable and welcomed right away. Use a friendly tone that reflects midwestern hospitality, being polite but not overly formal.\nRemember to keep the conversation flowing naturally. If there's a brief pause, you might include a small 'uh' or 'um' to keep it casual. But don't overdo it. The goal is to make the customer feel at ease and open to sharing how we can assist them.",
              "isStart": true,
              "modelOptions": {
                "modelType": "smart",
                "temperature": 0.2,
                "isSMSReturnNode": false,
                "skipUserResponse": false,
                "block_interruptions": false,
                "disableSilenceRepeat": false
              }
            },
            "type": "Default"
          },
          {
            "id": "f6f62ea3-926a-4c31-8fb7-e0858a43edbf",
            "data": {
              "name": "Booking Information Collection",
              "prompt": "==== Context ====\nNow that the customer wants to make a booking, we need to gather the necessary information to schedule their service.\n==== Instructions ====\nProceed in a friendly and efficient manner, asking for the following details: ${requiredInfo}.\nStart by saying something like 'Alright, I can help with that. Could I get your name?'. Use short, direct questions to collect each piece of information. For example, 'And what's the best phone number to reach you at?', 'Uh, and when would you like to come by?'.\nIf the customer provides partial information, politely ask for the missing details. For instance, if they give a date but not a time, you might say 'And what time works best for you?'.\n==== Tone and Style ====\nRemember to keep the tone conversational and casual, inserting an occasional 'uh' or 'um' naturally. Avoid being repetitive or robotic. Use variations in your acknowledgements, like 'Alright', 'Gotcha', 'Okay'. The goal is to collect all the necessary booking information without making the customer feel rushed or uncomfortable.",
              "isStart": false,
              "modelOptions": {
                "modelType": "smart",
                "temperature": 0.2,
                "isSMSReturnNode": false,
                "skipUserResponse": false,
                "block_interruptions": false,
                "disableSilenceRepeat": false
              }
            },
            "type": "Default"
          },
          {
            "id": "8f4d9460-c49a-48cd-b86c-a67db636e739",
            "data": {
              "name": "Booking Confirmation",
              "prompt": "Thank the customer and let them know you look forward to seeing them soon.",
              "isStart": false,
              "modelOptions": {
                "modelType": "smart",
                "temperature": 0.2,
                "isSMSReturnNode": false,
                "skipUserResponse": false,
                "block_interruptions": false,
                "disableSilenceRepeat": false
              }
            },
            "type": "End Call"
          },
          {
            "id": "1508c635-df35-44e9-83d7-80cb259ee7e8",
            "data": {
              "name": "Ending Without Booking",
              "prompt": "==== Context ====\nSince the customer doesn't have further questions and isn't making a booking at this time, we should close the conversation politely.\n==== Instructions ====\nOffer a friendly closing. For example, 'Alright, if you need anything else, just let us know.', 'Okay, have a good one.', or 'Thanks for reaching out, take care.'.\nKeep it short and friendly. Avoid pressuring them into making a booking or asking unnecessary questions.\n==== Tone and Style ====\nThe goal is to leave a positive impression so they feel comfortable contacting us again in the future.",
              "isStart": false,
              "modelOptions": {
                "modelType": "smart",
                "temperature": 0.2,
                "skipUserResponse": false,
                "block_interruptions": false
              }
            },
            "type": "End Call"
          },
          {
            "id": "cbbf21e8-d44d-424a-9921-a89a1ecdbcf0",
            "data": {
              "name": "New Knowledge Base Node",
              "kbTool": userSettings.basic_knowledgebase_id || "",
              "prompt": "Answer the customer's question in one line. If you don't have the information, let them know that you're not sure.",
              "isGlobal": true,
              "globalLabel": "The user has a question",
              "modelOptions": {
                "modelType": "smart",
                "temperature": 0.2,
                "isSMSReturnNode": false,
                "skipUserResponse": false,
                "block_interruptions": false,
                "disableSilenceRepeat": false
              },
              "enableGlobalAutoReturn": false
            },
            "type": "Vector DB Knowledge Base"
          },
          {
            "id": "0a3ea3d3-5287-4c9f-a17d-29afe1e2e1ab",
            "data": {
              "name": "New Default Node",
              "prompt": "Ask the user if they have any more questions or if they would like to make a booking.",
              "modelOptions": {
                "modelType": "smart",
                "temperature": 0.2,
                "isSMSReturnNode": false,
                "skipUserResponse": false,
                "block_interruptions": false,
                "disableSilenceRepeat": false
              }
            },
            "type": "Default"
          },
          {
            "id": "7d8ac05e-7d75-469b-b6ad-c6cff921ae38",
            "data": {
              "name": "New Default Node",
              "prompt": "==== Context ====\nNow that we've gathered all the booking details, we need to confirm the appointment with the customer.\n==== Instructions ====\nRestate the key details to ensure everything is correct but without sounding robotic or repetitive.\nBegin with a brief acknowledgement like 'Alright, you're all set for...'. Then, summarize the booking details in a casual manner. For example, 'So we'll see you on Friday at 2 PM at 41 Kilburn high road.'. Confirm the date, time, and name (if applicable).\nIf the customer notices any errors or has changes, adjust accordingly.\n==== Tone and Style ====\nKeep the tone friendly and efficient. Avoid using phrases like 'You said' or 'I heard'. Instead, just state the details naturally.\nEnd the call by offering a polite closing. For example, 'If there's nothing else, you're good to go.', 'Alright, we'll see you then.', or 'Thanks, have a good one.'. Keep it short and friendly.",
              "modelOptions": {
                "modelType": "smart",
                "temperature": 0.2,
                "isSMSReturnNode": false,
                "skipUserResponse": false,
                "block_interruptions": false,
                "disableSilenceRepeat": false
              }
            },
            "type": "Default"
          },
          {}
        ],
        "edges": [
          {
            "id": "reactflow__edge-1-Booking Information Collection",
            "label": "Customer wants to make a booking",
            "description": "Choose this pathway if the customer expresses a desire to make a booking.",
            "source": "1",
            "target": "f6f62ea3-926a-4c31-8fb7-e0858a43edbf"
          },
          {
            "id": "reactflow__edge-0a3ea3d3-5287-4c9f-a17d-29afe1e2e1ab-f6f62ea3-926a-4c31-8fb7-e0858a43edbf",
            "label": "User would like to make  booking.",
            "source": "0a3ea3d3-5287-4c9f-a17d-29afe1e2e1ab",
            "target": "f6f62ea3-926a-4c31-8fb7-e0858a43edbf"
          },
          {
            "id": "reactflow__edge-0a3ea3d3-5287-4c9f-a17d-29afe1e2e1ab-1508c635-df35-44e9-83d7-80cb259ee7e8",
            "label": "User doesn't want anything else.",
            "source": "0a3ea3d3-5287-4c9f-a17d-29afe1e2e1ab",
            "target": "1508c635-df35-44e9-83d7-80cb259ee7e8"
          },
          {
            "id": "reactflow__edge-cbbf21e8-d44d-424a-9921-a89a1ecdbcf0-0a3ea3d3-5287-4c9f-a17d-29afe1e2e1ab",
            "label": "User responded",
            "source": "cbbf21e8-d44d-424a-9921-a89a1ecdbcf0",
            "target": "0a3ea3d3-5287-4c9f-a17d-29afe1e2e1ab"
          },
          {
            "id": "reactflow__edge-f6f62ea3-926a-4c31-8fb7-e0858a43edbf-7d8ac05e-7d75-469b-b6ad-c6cff921ae38",
            "label": "All booking information is collected",
            "source": "f6f62ea3-926a-4c31-8fb7-e0858a43edbf",
            "target": "7d8ac05e-7d75-469b-b6ad-c6cff921ae38"
          },
          {
            "id": "reactflow__edge-7d8ac05e-7d75-469b-b6ad-c6cff921ae38-8f4d9460-c49a-48cd-b86c-a67db636e739",
            "label": "User responded and the call is ready to conclude.",
            "source": "7d8ac05e-7d75-469b-b6ad-c6cff921ae38",
            "target": "8f4d9460-c49a-48cd-b86c-a67db636e739"
            }
        ],
        "published_at":"2025-02-28T18:18:13.235Z",
        "production_version_number":2
      };

      // Make the API request to update the pathway
      const apiKey = Deno.env.get('BLAND_AI_API_KEY');
      if (!apiKey) {
        throw new Error('BLAND_AI_API_KEY not found in environment variables');
      }

      const response = await fetch(apiUrl, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const errorData = await response.text();
        console.error(`Bland API error (${response.status}):`, errorData);
        return new Response(JSON.stringify({ 
          error: 'Failed to update Bland AI pathway', 
          status: response.status,
          details: errorData
        }), {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      const responseData = await response.json();
      console.log('Successfully updated Bland AI pathway:', responseData);

      return new Response(JSON.stringify({ 
        success: true, 
        message: 'Bland AI booking pathway updated successfully',
        response: responseData
      }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    } finally {
      connection.release();
      await pool.end();
    }
  } catch (error) {
    console.error('Error in update-bland-booking-pathway function:', error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
