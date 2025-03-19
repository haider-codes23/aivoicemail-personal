
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.38.0";

const BLAND_AI_API_KEY = Deno.env.get("BLAND_AI_API_KEY") || "";
const SUPABASE_URL = Deno.env.get("SUPABASE_URL") || "";
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";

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
    // Parse request body
    const reqBody = await req.text();
    console.log("Raw request body:", reqBody);
    
    let parsedBody;
    try {
      parsedBody = JSON.parse(reqBody);
      console.log("Successfully parsed request body");
    } catch (parseError) {
      console.error("Failed to parse request body:", parseError);
      return new Response(
        JSON.stringify({ error: "Invalid request body format" }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }
    
    const { 
      userId, 
      serviceDescription, 
      requiredInfo, 
      openingHours 
    } = parsedBody;

    console.log("Received update request with parameters:", { 
      userId, 
      serviceDescriptionLength: serviceDescription?.length, 
      requiredInfoLength: requiredInfo?.length, 
      openingHoursLength: openingHours?.length 
    });
    
    if (!userId) {
      console.error("Missing userId parameter");
      return new Response(
        JSON.stringify({ error: "Missing userId parameter" }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    // Initialize Supabase client
    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
    console.log("Supabase client initialized");
    
    // Get user settings
    console.log("Fetching user settings for userId:", userId);
    const { data: userSettings, error: userError } = await supabase
      .from('user_settings')
      .select('cheslin_phone_number, basic_capabilities_greeting, basic_knowledgebase_id, pathway_id')
      .eq('user_id', userId)
      .single();
    
    if (userError) {
      console.error("Error fetching user settings:", userError);
      return new Response(
        JSON.stringify({ error: "Failed to retrieve user settings", details: userError }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }
    
    if (!userSettings) {
      console.error("No user settings found for userId:", userId);
      return new Response(
        JSON.stringify({ error: "No user settings found" }),
        { 
          status: 404, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    console.log("Retrieved user settings:", {
      cheslin_phone_number: userSettings.cheslin_phone_number,
      has_greeting: !!userSettings.basic_capabilities_greeting,
      has_knowledgebase: !!userSettings.basic_knowledgebase_id,
      pathway_id: userSettings.pathway_id
    });

    // Check if user has a pathway_id
    if (!userSettings.pathway_id) {
      console.error("User does not have a pathway_id set");
      return new Response(
        JSON.stringify({ error: "No pathway_id found for user" }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    // Prepare the payload with template values replaced
    const payload = {
      "name": `${userSettings.cheslin_phone_number} main pathway`,
      "description": "",
      "nodes": [
        {
          "id": "1",
          "data": {
            "name": "Start",
            "prompt": `==== Context ====\nAt this step, we are initiating the conversation with the customer. Here is a description of the services that our business provides: ${serviceDescription}. Your opening hours are ${openingHours}.\n==== Instructions ====\nWe need to greet them warmly and offer assistance in a friendly and casual manner. Think of how you'd naturally start a phone conversation with someone who just called in.\nBegin with a simple greeting: '${userSettings.basic_capabilities_greeting}'\n==== Tone, Style and language ====\nSpeak to the customer in whatever language they speak to you in, or ask for. Avoid using overly formal language or lengthy introductions. We want to make the customer feel comfortable and welcomed right away. Use a friendly tone that reflects midwestern hospitality, being polite but not overly formal.\nRemember to keep the conversation flowing naturally. If there's a brief pause, you might include a small 'uh' or 'um' to keep it casual. But don't overdo it. The goal is to make the customer feel at ease and open to sharing how we can assist them.`,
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
            "prompt": `==== Context ====\nNow that the customer wants to make a booking, we need to gather the necessary information to schedule their service.\n==== Instructions ====\nProceed in a friendly and efficient manner, asking for the following details: ${requiredInfo}.\nStart by saying something like 'Alright, I can help with that. Could I get your name?'. Use short, direct questions to collect each piece of information. For example, 'And what's the best phone number to reach you at?', 'Uh, and when would you like to come by?'.\nIf the customer provides partial information, politely ask for the missing details. For instance, if they give a date but not a time, you might say 'And what time works best for you?'.\n==== Tone and Style ====\nRemember to keep the tone conversational and casual, inserting an occasional 'uh' or 'um' naturally. Avoid being repetitive or robotic. Use variations in your acknowledgements, like 'Alright', 'Gotcha', 'Okay'. The goal is to collect all the necessary booking information without making the customer feel rushed or uncomfortable.`,
            "isStart": false,
            "condition": `You must make sure you have gathered all of the following information from the user: ${requiredInfo}.`,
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
            "condition": "The user hasn't asked a follow up question, explicit or implied",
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
            "prompt": "==== Context ====\nNow that we've gathered all the booking details, we need to confirm the appointment with the customer.\n==== Instructions ====\nRestate the key details to ensure everything is correct but without sounding robotic or repetitive.\nBegin with a brief acknowledgement like 'Alright, you're all set for...'. Then, summarize the booking details in a casual manner. For example, 'So we'll see you on Friday at 2 PM.'. Confirm the date, time, and name (if applicable).\nIf the customer notices any errors or has changes, adjust accordingly.\n==== Tone and Style ====\nKeep the tone friendly and efficient. Avoid using phrases like 'You said' or 'I heard'. Instead, just state the details naturally.\nEnd the call by offering a polite closing. For example, 'If there's nothing else, you're good to go.', 'Alright, we'll see you then.', or 'Thanks, have a good one.'. Keep it short and friendly.",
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
        }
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

    console.log("Prepared payload with dynamic values - payload size:", JSON.stringify(payload).length);

    // Use the user's pathway_id instead of hardcoded ID
    const pathwayId = userSettings.pathway_id;
    const url = `https://api.bland.ai/v1/pathway/${pathwayId}`;
    
    console.log(`Making request to Bland AI at: ${url}`);
    
    // Log API key presence (not the actual key for security)
    console.log("API key available:", !!BLAND_AI_API_KEY);
    
    // Make the request
    try {
      const response = await fetch(url, {
        method: "POST",
        headers: {
          "authorization": BLAND_AI_API_KEY,
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });

      console.log("Bland AI response status:", response.status);
      
      // Get full text response for debugging
      const responseText = await response.text();
      console.log("Bland AI raw response:", responseText);
      
      // Parse the response
      let responseData;
      try {
        responseData = JSON.parse(responseText);
        console.log("Successfully parsed Bland AI response");
      } catch (parseError) {
        console.error("Failed to parse Bland AI response:", parseError);
        return new Response(
          JSON.stringify({ 
            error: "Invalid response from Bland AI API", 
            raw_response: responseText
          }),
          { 
            status: 500, 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
          }
        );
      }
      
      if (!response.ok) {
        console.error("Bland AI API error:", responseData);
        return new Response(
          JSON.stringify({ error: "Failed to update Bland AI pathway", details: responseData }),
          { 
            status: response.status, 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
          }
        );
      }

      console.log("Successfully updated Bland AI pathway");
      
      // Return success response
      return new Response(
        JSON.stringify({ success: true, data: responseData }),
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    } catch (fetchError) {
      console.error("Fetch error when calling Bland AI:", fetchError);
      return new Response(
        JSON.stringify({ 
          error: "Failed to communicate with Bland AI", 
          details: fetchError.message 
        }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }
  } catch (error) {
    console.error("Unhandled error in update-bland-booking-pathway:", error);
    
    return new Response(
      JSON.stringify({ 
        error: error.message || "An unknown error occurred",
        stack: error.stack
      }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
});
