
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
    console.log("Update Pathway Changes function started");
    let requestBody;
    
    try {
      requestBody = await req.json();
      console.log("Request body received:", JSON.stringify(requestBody, null, 2));
    } catch (jsonError) {
      console.error("Error parsing request JSON:", jsonError);
      return new Response(
        JSON.stringify({ error: "Invalid JSON in request body" }),
        { headers: corsHeaders, status: 400 }
      );
    }
    
    // Extract data from the request body
    const { pathwayId, userId, pathwayData } = requestBody;

    if (!userId) {
      return new Response(
        JSON.stringify({ error: "User ID is required" }),
        { headers: corsHeaders, status: 400 }
      );
    }

    if (!pathwayId) {
      return new Response(
        JSON.stringify({ error: "Pathway ID is required" }),
        { headers: corsHeaders, status: 400 }
      );
    }
    
    if (!pathwayData) {
      return new Response(
        JSON.stringify({ error: "Pathway data is required" }),
        { headers: corsHeaders, status: 400 }
      );
    }

    console.log(`Updating pathway ${pathwayId} for user ${userId}`);
    
    // Create Supabase client
    const supabaseUrl = Deno.env.get("SUPABASE_URL") || "";
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
    
    if (!supabaseUrl || !supabaseServiceKey) {
      console.error("Missing Supabase credentials");
      return new Response(
        JSON.stringify({ error: "Server configuration error" }),
        { headers: corsHeaders, status: 500 }
      );
    }
    
    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    
    // Update the pathway in Bland AI
    const blandApiUrl = `https://api.bland.ai/v1/pathway/${pathwayId}`;
    
    // Extract the nodes and edges from the pathwayData
    const payload = {
      nodes: pathwayData.nodes || [],
      edges: pathwayData.edges || [],
      // Include any other fields needed by the Bland AI API
    };
    
    if (pathwayData.globalConfig) {
      payload.globalConfig = pathwayData.globalConfig;
    }
    
    console.log("Making API call to Bland AI...");
    console.log("Payload being sent:", JSON.stringify(payload, null, 2));
    
    try {
      // Make the API call to Bland AI
      const blandResponse = await fetch(blandApiUrl, {
        method: "POST",
        headers: {
          "authorization": BLAND_AI_API_KEY,
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });
      
      console.log("Bland API response status:", blandResponse.status);
      
      // Get the response text
      const blandResponseText = await blandResponse.text();
      console.log("Bland API raw response:", blandResponseText);
      
      if (!blandResponse.ok) {
        throw new Error(`Bland AI API error: ${blandResponse.status} ${blandResponseText}`);
      }
      
      // Parse the response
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
            rawResponse: blandResponseText 
          }),
          { headers: corsHeaders, status: 500 }
        );
      }
      
      console.log("Successfully updated pathway in Bland AI");
      
      // Return success response
      return new Response(
        JSON.stringify({ 
          success: true, 
          message: "Pathway updated successfully",
          data: blandData 
        }),
        { headers: corsHeaders, status: 200 }
      );
      
    } catch (fetchError) {
      console.error("Error communicating with Bland AI:", fetchError);
      return new Response(
        JSON.stringify({ error: fetchError.message || "Error communicating with Bland AI" }),
        { headers: corsHeaders, status: 500 }
      );
    }
    
  } catch (error) {
    console.error("Unhandled error:", error);
    return new Response(
      JSON.stringify({ 
        error: error.message || "Unknown error occurred",
        stack: error.stack 
      }),
      { headers: corsHeaders, status: 500 }
    );
  }
});
