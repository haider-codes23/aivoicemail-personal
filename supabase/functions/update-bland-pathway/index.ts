
// Follow this setup guide to integrate the Deno runtime into your application:
// https://deno.land/manual/examples/deploy_node_app

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.38.0";

const BLAND_AI_API_KEY = Deno.env.get("BLAND_AI_API_KEY") || "";

serve(async (req) => {
  try {
    // Get the request body
    const { userId, greeting, prompt, knowledgebaseId, phoneNumber, pathwayId } = await req.json();

    if (!userId) {
      return new Response(
        JSON.stringify({ error: "User ID is required" }),
        { headers: { "Content-Type": "application/json" }, status: 400 }
      );
    }

    // Create Supabase client
    const supabaseUrl = Deno.env.get("SUPABASE_URL") || "";
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Set up the Bland AI API request payload
    const knowledgebaseNodeId = knowledgebaseId || "2d30b9a3-fa6e-4345-a742-c7dc6af3b91d";
    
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
            "text": greeting,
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
            "prompt": prompt,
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
          "id": "b7a89dfc-154f-48ff-9960-e118eb905431",
          "data": {
            "name": "New Knowledge Base Node",
            "kbTool": "KB-f8e6ed18-9af1-4993-ab4a-32f600ad2b32",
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
          "id": knowledgebaseNodeId,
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
    
    // Make the API call to Bland AI
    const blandResponse = await fetch(blandApiUrl, {
      method: "POST",
      headers: {
        "authorization": BLAND_AI_API_KEY,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });
    
    if (!blandResponse.ok) {
      const errorText = await blandResponse.text();
      console.error("Bland AI API error:", errorText);
      throw new Error(`Bland AI API error: ${blandResponse.status} ${errorText}`);
    }
    
    const blandData = await blandResponse.json();
    
    // Return success response
    return new Response(
      JSON.stringify({ success: true, data: blandData }),
      { headers: { "Content-Type": "application/json" }, status: 200 }
    );
  } catch (error) {
    console.error("Error in update-bland-pathway:", error);
    return new Response(
      JSON.stringify({ error: error.message || "Unknown error occurred" }),
      { headers: { "Content-Type": "application/json" }, status: 500 }
    );
  }
});
