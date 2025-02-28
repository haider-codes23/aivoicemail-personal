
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
    const { userId, greeting, prompt, knowledgebaseId, phoneNumber, pathwayId } = requestBody;

    if (!userId) {
      return new Response(
        JSON.stringify({ error: "User ID is required" }),
        { headers: corsHeaders, status: 400 }
      );
    }

    console.log("Received parameters:", {
      userId,
      greeting: greeting ? greeting.substring(0, 30) + "..." : null,
      promptLength: prompt ? prompt.length : 0,
      knowledgebaseId,
      phoneNumber,
      pathwayId
    });

    // Create Supabase client
    const supabaseUrl = Deno.env.get("SUPABASE_URL") || "";
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Get the user's settings
    const { data: userSettings, error: settingsError } = await supabase
      .from('user_settings')
      .select('basic_knowledgebase_id, simple_ai_prompt')
      .eq('user_id', userId)
      .single();

    if (settingsError) {
      console.error("Error fetching user settings:", settingsError);
      return new Response(
        JSON.stringify({ error: "Failed to retrieve user settings" }),
        { headers: corsHeaders, status: 500 }
      );
    }

    // Get user's knowledge base ID or use the one passed in the request
    const userKnowledgebaseId = userSettings?.basic_knowledgebase_id || knowledgebaseId || null;
    
    // Get user's simple AI prompt or use the one passed in the request
    const userSimpleAiPrompt = userSettings?.simple_ai_prompt || prompt || "Help the customer with their inquiry.";
    
    console.log("Using simple_ai_prompt from database:", userSimpleAiPrompt ? "Yes" : "No");
    
    if (!userKnowledgebaseId) {
      console.warn("No knowledge base ID found for user. Knowledge base node will be disabled.");
    }
    
    // Set up the Bland AI API request payload
    const knowledgebaseNodeId = "knowledgebaseNodeId";
    
    // Update the pathway in Bland AI
    const blandApiUrl = `https://api.bland.ai/v1/pathway/${pathwayId || "bb6b6ffd-5620-47a4-9352-52edd4798a84"}`;
    
    const payload = {
      "name": `${phoneNumber} Main Pathway`,
      "description": "Original Pathway",
      "nodes": [
        {
          "id": "1",
          "data": {
            "name": "Start",
            "text": greeting || "Hello, thanks for calling. How can I help you today?",
            "isStart": "true",
            "globalPrompt": "",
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
          "id": "randomnode_1710288871721",
          "data": {
            "name": "New Node",
            "prompt": userSimpleAiPrompt, // Using the user's simple AI prompt from the database
            "globalPrompt": "",
            "modelOptions": {
              "modelType": "smart",
              "temperature": 0.2,
              "isSMSReturnNode": "false",
              "skipUserResponse": "false",
              "block_interruptions": "false",
              "disableSilenceRepeat": "false"
            }
          },
          "type": "Default"
        },
        {
          "id": knowledgebaseNodeId,
          "data": {
            "name": "New Knowledge Base Node",
            "kbTool": userKnowledgebaseId || null,
            "prompt": "Answer customer questions. If you don't have the answer, just let them know that you're not sure but you'll make a note for the team.",
            "isGlobal": "true",
            "globalLabel": "user asks a question",
            "globalPrompt": "",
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
        },
        {
          "id": "randomnode_1710265871721",
          "data": {
            "name": "New Default Node",
            "prompt": "Respond to the customer",
            "globalPrompt": "",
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
          "id": "aaa97c0a-8c0f-48d9-b4ce-072cdbdcd0ef",
          "data": {
            "name": "New End Call Node",
            "prompt": "Thank the user and hang up.",
            "globalPrompt": "",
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
        }
      ],
      "edges": [
        {
          "id": "reactflow__edge-1-randomnode_1710288871721",
          "label": "The customer responds",
          "source": "1",
          "target": "randomnode_1710288871721"
        },
        {
          "id": "reactflow__edge-randomnode_1710288871721-2d30b9a3-fa6e-4345-a742-c7dc6af3b91d",
          "label": "User responded and the conversation is not over.",
          "source": "randomnode_1710288871721",
          "target": "2d30b9a3-fa6e-4345-a742-c7dc6af3b91d"
        },
        {
          "id": "reactflow__edge-2d30b9a3-fa6e-4345-a742-c7dc6af3b91d-randomnode_1710288871721",
          "label": "User responded",
          "source": "2d30b9a3-fa6e-4345-a742-c7dc6af3b91d",
          "target": "randomnode_1710288871721"
        },
        {
          "id": "reactflow__edge-randomnode_1710288871721-aaa97c0a-8c0f-48d9-b4ce-072cdbdcd0ef",
          "label": "The conversation has reached a natural conclusion.",
          "source": "randomnode_1710288871721",
          "target": "aaa97c0a-8c0f-48d9-b4ce-072cdbdcd0ef"
        }
      ],
      "published_at": "2025-02-27T14:02:24.690Z",
      "production_version_number": "2"
    };
    
    console.log("Making API call to Bland AI...");
    console.log("Using knowledge base ID:", userKnowledgebaseId || "null (knowledge base disabled)");
    
    // Make the API call to Bland AI
    let blandResponse;
    let blandResponseText;
    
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
      
      // First try to get the raw text
      blandResponseText = await blandResponse.text();
      console.log("Bland API raw response:", blandResponseText);
      
      if (!blandResponse.ok) {
        throw new Error(`Bland AI API error: ${blandResponse.status} ${blandResponseText}`);
      }
      
    } catch (fetchError) {
      console.error("Fetch error in Bland AI API call:", fetchError);
      return new Response(
        JSON.stringify({ 
          error: "Error communicating with Bland AI API", 
          details: fetchError.message 
        }),
        { headers: corsHeaders, status: 500 }
      );
    }
    
    // Try to parse the response as JSON
    let blandData;
    try {
      if (blandResponseText && blandResponseText.trim()) {
        blandData = JSON.parse(blandResponseText);
      } else {
        blandData = { message: "No content returned from Bland AI" };
      }
    } catch (parseError) {
      console.error("Error parsing Bland AI response:", parseError);
      return new Response(
        JSON.stringify({ 
          error: "Invalid JSON response from Bland AI", 
          rawResponse: blandResponseText,
          details: parseError.message
        }),
        { headers: corsHeaders, status: 500 }
      );
    }
    
    console.log("Bland API call completed successfully");
    
    // Return success response
    return new Response(
      JSON.stringify({ success: true, data: blandData }),
      { headers: corsHeaders, status: 200 }
    );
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
