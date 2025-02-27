
// Follow this setup guide to integrate the Deno runtime into your application:
// https://deno.land/manual/examples/deploy_node_app

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.38.0";

const BLAND_AI_API_KEY = Deno.env.get("BLAND_AI_API_KEY") || "";
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Content-Type': 'application/json'
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log("Update Bland Pathway function started");
    let requestBody;
    
    try {
      requestBody = await req.json();
      console.log("Request body parsed:", JSON.stringify(requestBody, null, 2));
    } catch (jsonError) {
      console.error("Error parsing request JSON:", jsonError);
      return new Response(
        JSON.stringify({ error: "Invalid JSON in request body" }),
        { headers: corsHeaders, status: 400 }
      );
    }
    
    // Get the request body
    const { 
      userId,
      phoneNumber,
      greeting,
      serviceDescription,
      requiredInfo,
      openingHours,
      knowledgebaseId,
      pathwayId = "bb6b6ffd-5620-47a4-9352-52edd4798a84" // Default pathway ID
    } = requestBody;

    if (!userId) {
      return new Response(
        JSON.stringify({ error: "User ID is required" }),
        { headers: corsHeaders, status: 400 }
      );
    }

    console.log("Received parameters:", {
      userId,
      phoneNumber,
      greeting: greeting ? greeting.substring(0, 30) + "..." : null,
      serviceDescription: serviceDescription ? serviceDescription.substring(0, 30) + "..." : null,
      requiredInfoLength: requiredInfo ? requiredInfo.length : 0,
      openingHoursLength: openingHours ? openingHours.length : 0,
      knowledgebaseId,
      pathwayId
    });

    // Set up the Bland AI API request payload
    const payload = {
      "name": `${phoneNumber} main pathway`,
      "description": "",
      "nodes": [
        {
          "id": "1",
          "data": {
            "name": "Start",
            "text": greeting || "Hello, thanks for calling. How can I help you today?",
            "isStart": "true",
            "globalPrompt": "This is a phone call. Do not use exclamation marks. \n\nConvert 24HR format timings to 12 HR format - e.g 14:00 should be written as 2 PM. ",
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
            "name": "Reservation Successful",
            "prompt": "Tell the user that you have taken down the provided details.\n\nThank them and say goodbye.",
            "globalPrompt": "This is a phone call. Do not use exclamation marks.\n\nConvert 24HR format timings to 12 HR format - e.g 14:00 should be written as 2 PM. ",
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
          "id": "randomnode_1712264028449",
          "data": {
            "name": "Ask for reservation info",
            "prompt": `For context, you're a receptionist. Here is a description of the services your business provides : ${serviceDescription || "our services"}. Here are your opening hours: ${openingHours || "our standard hours"}.\n\nAsk for the following required information: ${requiredInfo || "name, contact details, and preferred date and time"}. Ask each question one at a time.`,
            "condition": `You must get the following required information: ${requiredInfo || "name, contact details, and preferred date and time"}`,
            "globalPrompt": "This is a phone call. Do not use exclamation marks.\n\nConvert 24HR format timings to 12 HR format - e.g 14:00 should be written as 2 PM. ",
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
            "kbTool": knowledgebaseId || "KB-f8e6ed18-9af1-4993-ab4a-32f600ad2b32",
            "prompt": "Answer any questions that the user may have, by referring to the knowledge base you have. \n\nAnswer the question in 1 line.",
            "isGlobal": "true",
            "globalLabel": "user has a question",
            "globalPrompt": "This is a phone call. Do not use exclamation marks.\n\nConvert 24HR format timings to 12 HR format - e.g 14:00 should be written as 2 PM. ",
            "modelOptions": {
              "modelType": "smart",
              "temperature": "0.2",
              "isSMSReturnNode": "false",
              "skipUserResponse": "false",
              "block_interruptions": "false",
              "disableSilenceRepeat": "false"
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
    
    console.log("Making API call to Bland AI...");
    
    // Make the API call to Bland AI
    const blandApiUrl = `https://api.bland.ai/v1/pathway/${pathwayId}`;
    let blandResponse;
    
    try {
      // Make the API call to Bland AI
      blandResponse = await fetch(blandApiUrl, {
        method: "POST",
        headers: {
          "authorization": BLAND_AI_API_KEY,
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });
      
      console.log("Bland API response status:", blandResponse.status);
      
      if (!blandResponse.ok) {
        const errorText = await blandResponse.text();
        console.error("Bland API error response:", errorText);
        throw new Error(`Bland AI API error: ${blandResponse.status} ${errorText}`);
      }
      
      const blandData = await blandResponse.json();
      console.log("Bland API call completed successfully:", JSON.stringify(blandData, null, 2));
      
      // Create Supabase client
      const supabaseUrl = Deno.env.get("SUPABASE_URL") || "";
      const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
      const supabase = createClient(supabaseUrl, supabaseServiceKey);
      
      // Update the user's pathway_id if needed
      if (blandData.id) {
        const { error } = await supabase
          .from('user_settings')
          .update({ pathway_id: blandData.id })
          .eq('user_id', userId);
          
        if (error) {
          console.error("Error updating user's pathway_id:", error);
        } else {
          console.log("Updated user's pathway_id to:", blandData.id);
        }
      }
      
      // Return success response
      return new Response(
        JSON.stringify({ success: true, data: blandData }),
        { headers: corsHeaders, status: 200 }
      );
    } catch (error) {
      console.error("Error in Bland AI API call:", error);
      return new Response(
        JSON.stringify({ error: error.message || "Error communicating with Bland AI API" }),
        { headers: corsHeaders, status: 500 }
      );
    }
  } catch (error) {
    console.error("Error in update-bland-pathway:", error);
    return new Response(
      JSON.stringify({ 
        error: error.message || "Unknown error occurred",
        stack: error.stack
      }),
      { headers: corsHeaders, status: 500 }
    );
  }
});
