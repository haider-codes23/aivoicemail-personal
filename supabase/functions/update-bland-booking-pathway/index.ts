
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
    const { 
      userId, 
      serviceDescription, 
      requiredInfo, 
      openingHours 
    } = await req.json();

    console.log("Received update request for userId:", userId);
    
    if (!userId) {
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
    
    // Get user settings
    const { data: userSettings, error: userError } = await supabase
      .from('user_settings')
      .select('cheslin_phone_number, basic_capabilities_greeting, basic_knowledgebase_id, pathway_id')
      .eq('user_id', userId)
      .single();
    
    if (userError || !userSettings) {
      console.error("Error fetching user settings:", userError);
      return new Response(
        JSON.stringify({ error: "Failed to retrieve user settings" }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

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
            "text": userSettings.basic_capabilities_greeting || "Hello, thanks for calling. How can I help you today?",
            "isStart": "true",
            "globalPrompt": "This is a phone call. Do not use exclamation marks. \n\nConvert 24HR format timings to 12 HR format - e.g 14:00 should be written as 2 PM. ",
            "modelOptions": {
              "modelType": "smart",
              "temperature": "0.2",
              "isSMSReturnNode": false,
              "skipUserResponse": false,
              "block_interruptions": false,
              "disableSilenceRepeat": false
            }
          },
          "type": "Default"
        },
        {
          "id": "randomnode_1710288752186",
          "data": {
            "name": "Reservation Successful",
            "prompt": "Tell the user that you have taken down the provided details. If they have no further questions, \n\nThank them and say goodbye.",
            "globalPrompt": "This is a phone call. Do not use exclamation marks.\n\nConvert 24HR format timings to 12 HR format - e.g 14:00 should be written as 2 PM. ",
            "modelOptions": {
              "modelType": "smart",
              "temperature": "0.2",
              "isSMSReturnNode": false,
              "skipUserResponse": false,
              "block_interruptions": false,
              "disableSilenceRepeat": false
            }
          },
          "type": "End Call"
        },
        {
          "id": "randomnode_1712264028449",
          "data": {
            "name": "Help the user",
            "prompt": `For context, you're a receptionist. Here is a description of the services your business provides : ${serviceDescription}. Here are your opening hours: ${openingHours}.\n\n If the user wants to make a booking, ask for the following required information: ${requiredInfo}. Ask each question one at a time.`,
            "condition": `If the user wants to make a booking, You must get the following required information: ${requiredInfo}. If they don't want to make a booking, then they may progress to the next node',
            "globalPrompt": "This is a phone call. Do not use exclamation marks.\n\nConvert 24HR format timings to 12 HR format - e.g 14:00 should be written as 2 PM. ",
            "modelOptions": {
              "modelType": "smart",
              "temperature": "0.2",
              "isSMSReturnNode": false,
              "skipUserResponse": false,
              "block_interruptions": false,
              "disableSilenceRepeat": false
            }
          },
          "type": "Default"
        },
        {
          "id": "randomnode_1712264120477",
          "data": {
            "url": "https://api.bland.ai/reservation",
            "body": "{\n    \"date\" : \"{{date}}\",\n    \"time\" : \"{{time}}\",\n    \"guests\": {{number_of_people}}\n}",
            "name": "Reservation Booking",
            "tags": [],
            "text": "Please give me a moment as I check our availability..",
            "method": "POST",
            "extractVars": [["date","string","Desired Date of reservation, in MM/DD/YYYY format"],["time","string","Desired Time of Reservation in 24HR Format e.g 13:30"],["number_of_people","integer","Number of people for the reservation"]],
            "globalPrompt": "This is a phone call. Do not use exclamation marks.\n\nConvert 24HR format timings to 12 HR format - e.g 14:00 should be written as 2 PM. ",
            "modelOptions": {
              "modelType": "smart",
              "temperature": "0.2"
            },
            "responseData": [
              {"data":"$.reserved","name":"reservation_success","context":""},
              {"data":"$.available_slots","name":"available_slots","context":"Available slots for the date provided"}
            ],
            "timeoutValue": "10",
            "responsePathways": [
              ["reservation_success","==","true",{"id":"randomnode_1710288752186","name":"Reservation Successful"}],
              ["reservation_success","==","false",{"id":"randomnode_1712265110018","name":"Find new timeslot"}]
            ],
            "extractVarSettings": {}
          },
          "type": "Webhook"
        },
        {
          "id": "randomnode_1712265110018",
          "data": {
            "name": "Find new timeslot",
            "prompt": "Tell the user that there are no more slots for that given date and time. Give alternatives to the user given the available slots you have in your conversation history.",
            "extractVars": [["time","string","Time that the user wants to reserve for, in 24HR format e.g. 13:30"]],
            "globalPrompt": "This is a phone call. Do not use exclamation marks.\n\nConvert 24HR format timings to 12 HR format - e.g 14:00 should be written as 2 PM. "
          },
          "type": "Default"
        },
        {
          "id": "randomnode_1712345912501",
          "data": {
            "name": "Restaurant Questions",
            "kbTool": userSettings.basic_knowledgebase_id || "",
            "prompt": "Answer any questions that the user may have, by referring to the knowledge base you have. \n\nAnswer the question in 1 line.",
            "isGlobal": "true",
            "globalLabel": "user has a question",
            "globalPrompt": "This is a phone call. Do not use exclamation marks.\n\nConvert 24HR format timings to 12 HR format - e.g 14:00 should be written as 2 PM. ",
            "modelOptions": {
              "modelType": "smart",
              "temperature": "0.2",
              "isSMSReturnNode": false,
              "skipUserResponse": false,
              "block_interruptions": false,
              "disableSilenceRepeat": false
            },
            "speechDuringKBPrompt": "let me check on that"
          },
          "type": "Vector DB Knowledge Base"
        }
      ],
      "edges": [
        {
          "id": "reactflow__edge-1-randomnode_1712264028449",
          "label": "user responded",
          "source": "1",
          "target": "randomnode_1712264028449"
        },
        {
          "id": "reactflow__edge-randomnode_1712265110018-randomnode_1712264120477",
          "label": "reserve",
          "source": "randomnode_1712265110018",
          "target": "randomnode_1712264120477"
        },
        {
          "id": "reactflow__edge-randomnode_1712265110018-randomnode_1712265110018",
          "label": "user gives time slot not in available slots",
          "source": "randomnode_1712265110018",
          "target": "randomnode_1712265110018"
        },
        {
          "id": "reactflow__edge-randomnode_1712264028449-randomnode_1712264120477",
          "label": "The user provides all the required information",
          "source": "randomnode_1712264028449",
          "target": "randomnode_1712264120477"
        },
        {
          "id": "reactflow__edge-randomnode_1712264120477-randomnode_1710288752186",
          "label": "reservation_success == true",
          "source": "randomnode_1712264120477",
          "target": "randomnode_1710288752186"
        },
        {
          "id": "reactflow__edge-randomnode_1712264120477-randomnode_1712265110018",
          "label": "reservation_success == false",
          "source": "randomnode_1712264120477",
          "target": "randomnode_1712265110018"
        }
      ],
      "published_at": "2025-02-27T16:34:08.253Z",
      "production_version_number": "2"
    };

    // Use the user's pathway_id instead of hardcoded ID
    const pathwayId = userSettings.pathway_id;
    const url = `https://api.bland.ai/v1/pathway/${pathwayId}`;
    
    console.log(`Making request to ${url}`);
    
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "authorization": BLAND_AI_API_KEY,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    // Get response data
    const responseData = await response.json();
    
    if (!response.ok) {
      console.error("Bland AI API error:", responseData);
      return new Response(
        JSON.stringify({ error: "Failed to update Bland AI pathway", details: responseData }),
        { 
          status: 500, 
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
  } catch (error) {
    console.error("Error in update-bland-booking-pathway:", error);
    
    return new Response(
      JSON.stringify({ error: error.message || "An unknown error occurred" }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
});
