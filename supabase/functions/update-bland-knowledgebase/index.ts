
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const BLAND_AI_API_KEY = Deno.env.get("BLAND_AI_API_KEY") || "";

interface RequestBody {
  knowledgebaseId: string;
  name: string;
  description: string;
  text: string;
}

serve(async (req) => {
  try {
    // Handle preflight CORS request
    if (req.method === "OPTIONS") {
      return new Response("ok", {
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "POST",
          "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
        }
      });
    }

    // Validate request method
    if (req.method !== "POST") {
      return new Response(JSON.stringify({ error: "Method not allowed" }), {
        status: 405,
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*",
        },
      });
    }

    // Parse request body
    const { knowledgebaseId, name, description, text } = await req.json() as RequestBody;

    if (!knowledgebaseId || !text) {
      return new Response(JSON.stringify({ error: "Missing required parameters" }), {
        status: 400,
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*",
        },
      });
    }

    // Make the API call to Bland AI
    const response = await fetch(`https://api.bland.ai/v1/knowledgebases/${knowledgebaseId}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        "Authorization": BLAND_AI_API_KEY,
      },
      body: JSON.stringify({
        name: name || "Customer Support Knowledgebase",
        description: description || "Generated from user content",
        text: text,
      }),
    });

    const blandResponse = await response.json();

    if (!response.ok) {
      console.error("Bland AI API error:", blandResponse);
      throw new Error("Failed to update knowledgebase in Bland AI");
    }

    return new Response(JSON.stringify({ success: true, data: blandResponse }), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
      },
    });
  } catch (error) {
    console.error("Error in update-bland-knowledgebase function:", error);
    
    return new Response(JSON.stringify({ error: error.message || "Internal server error" }), {
      status: 500,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
      },
    });
  }
});
