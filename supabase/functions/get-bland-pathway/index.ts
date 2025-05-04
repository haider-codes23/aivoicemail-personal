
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
  console.log("GET-BLAND-PATHWAY function called");
  
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    console.log("Handling OPTIONS preflight request");
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Parse the request
    let requestBody;
    try {
      requestBody = await req.json();
      console.log("Request parsed successfully:", JSON.stringify(requestBody));
    } catch (jsonError) {
      console.error("Failed to parse request JSON:", jsonError);
      return new Response(
        JSON.stringify({ error: "Invalid JSON in request body" }),
        { headers: corsHeaders, status: 400 }
      );
    }
    
    const { pathwayId, userId } = requestBody;
    console.log("Received pathwayId:", pathwayId);
    console.log("Received userId:", userId);

    if (!userId) {
      console.error("Missing userId in request");
      return new Response(
        JSON.stringify({ error: "User ID is required" }),
        { headers: corsHeaders, status: 400 }
      );
    }

    // Create Supabase client
    const supabaseUrl = Deno.env.get("SUPABASE_URL") || "";
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
    console.log("Creating Supabase client with URL:", supabaseUrl ? "URL present" : "Missing URL");
    console.log("Service role key present:", supabaseServiceKey ? "Yes" : "No");
    
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Check if we have cached pathway data
    const { data: userSettings, error: settingsError } = await supabase
      .from('user_settings')
      .select('pathway_data, pathway_id')
      .eq('user_id', userId)
      .single();
      
    if (settingsError) {
      console.error("Error fetching user settings:", settingsError);
      return new Response(
        JSON.stringify({ error: "Failed to retrieve user settings" }),
        { headers: corsHeaders, status: 500 }
      );
    }
    
    // If no pathwayId was provided, use one from user settings
    let pathwayIdToUse = pathwayId || userSettings?.pathway_id;
    console.log("Using pathwayId:", pathwayIdToUse);
    
    // Check if we have locally edited data first
    if (userSettings?.pathway_data && Object.keys(userSettings.pathway_data).length > 0) {
      console.log("Found cached pathway data in user_settings");
      return new Response(
        JSON.stringify(userSettings.pathway_data),
        { headers: corsHeaders, status: 200 }
      );
    }
    
    // If no cached data or pathwayId, return an error
    if (!pathwayIdToUse) {
      console.error("No pathway ID found for user", userId);
      return new Response(
        JSON.stringify({ error: "No pathway ID found for this user" }),
        { headers: corsHeaders, status: 404 }
      );
    }

    // Call Bland AI API to get pathway data
    const blandApiUrl = `https://api.bland.ai/v1/pathway/${pathwayIdToUse}/version/2`;
    console.log("Calling Bland AI API URL:", blandApiUrl);
    console.log("Bland AI API Key present:", BLAND_AI_API_KEY ? "Yes" : "No");
    
    let blandResponse;
    try {
      blandResponse = await fetch(blandApiUrl, {
        method: "GET",
        headers: {
          "authorization": BLAND_AI_API_KEY,
          "Content-Type": "application/json"
        }
      });
      
      console.log("Bland AI API response status:", blandResponse.status);
      
      if (!blandResponse.ok) {
        const errorText = await blandResponse.text();
        console.error(`Bland AI API error: ${blandResponse.status} ${errorText}`);
        throw new Error(`Bland AI API error: ${blandResponse.status} ${errorText}`);
      }
      
      const pathwayData = await blandResponse.json();
      console.log("Bland API response parsed successfully");
      console.log("Number of nodes:", pathwayData.nodes?.length || 0);
      console.log("Number of edges:", pathwayData.edges?.length || 0);
      console.log("First node ID:", pathwayData.nodes?.[0]?.id || "No nodes");
      
      // Look for globalConfig in nodes array
      const globalConfigNodeIndex = pathwayData.nodes?.findIndex((node: any) => 
        node.globalConfig || (node.data && node.data.globalConfig)
      );
      
      if (globalConfigNodeIndex !== -1) {
        console.log("Found globalConfig in node at index:", globalConfigNodeIndex);
      }
      
      // Store the raw pathway data in the user_settings table
      const { error: updateError } = await supabase
        .from('user_settings')
        .update({ 
          pathway_data: pathwayData,
          pathway_id: pathwayIdToUse 
        })
        .eq('user_id', userId);
        
      if (updateError) {
        console.error("Error updating pathway_data in user_settings:", updateError);
        // Continue anyway to return the pathway data to the user
      } else {
        console.log("Successfully stored pathway_data in user_settings for user:", userId);
      }
      
      return new Response(
        JSON.stringify(pathwayData),
        { headers: corsHeaders, status: 200 }
      );
      
    } catch (fetchError) {
      console.error("Error fetching from Bland AI API:", fetchError);
      return new Response(
        JSON.stringify({ 
          error: "Error retrieving pathway from Bland AI", 
          details: fetchError.message 
        }),
        { headers: corsHeaders, status: 500 }
      );
    }
    
  } catch (error) {
    console.error("Error in get-bland-pathway:", error);
    return new Response(
      JSON.stringify({ 
        error: error.message || "Unknown error occurred",
        stack: error.stack
      }),
      { headers: corsHeaders, status: 500 }
    );
  }
});
