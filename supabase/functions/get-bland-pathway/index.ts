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

  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    console.log("Handling OPTIONS preflight request");
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Parse request
    let requestBody;
    try {
      requestBody = await req.json();
      console.log("Request parsed successfully:", JSON.stringify(requestBody));
    } catch (jsonError) {
      console.error("Invalid JSON in request:", jsonError);
      return new Response(JSON.stringify({ error: "Invalid JSON in request body" }), { headers: corsHeaders, status: 400 });
    }

    const { pathwayId, userId } = requestBody;
    if (!userId) {
      return new Response(JSON.stringify({ error: "User ID is required" }), { headers: corsHeaders, status: 400 });
    }

    // Create Supabase client
    const supabaseUrl = Deno.env.get("SUPABASE_URL") || "";
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Get pathway_id from DB if not provided
    let pathwayIdToUse = pathwayId;
    if (!pathwayIdToUse) {
      const { data: userSettings, error: settingsError } = await supabase
        .from('user_settings')
        .select('pathway_id')
        .eq('user_id', userId)
        .single();

      if (settingsError) {
        console.error("Error fetching pathway_id from DB:", settingsError);
      }
      pathwayIdToUse = userSettings?.pathway_id;
    }

    if (!pathwayIdToUse) {
      return new Response(JSON.stringify({ error: "No pathway ID found for this user" }), { headers: corsHeaders, status: 404 });
    }

    // -----------------------
    // Phase 1: Always call Bland AI first
    // -----------------------
    const blandApiUrl = `https://api.bland.ai/v1/pathway/${pathwayIdToUse}/version/2`;
    console.log("Calling Bland AI API URL:", blandApiUrl);

    try {
      const blandResponse = await fetch(blandApiUrl, {
        method: "GET",
        headers: {
          "authorization": BLAND_AI_API_KEY,
          "Content-Type": "application/json"
        }
      });

      console.log("Bland AI API status:", blandResponse.status);

      if (!blandResponse.ok) {
        throw new Error(`Bland AI API error: ${blandResponse.status} ${await blandResponse.text()}`);
      }

      const pathwayData = await blandResponse.json();
      console.log("Bland AI data received: nodes:", pathwayData.nodes?.length || 0, "edges:", pathwayData.edges?.length || 0);

      // Update Supabase with fresh data
      const { error: updateError } = await supabase
        .from('user_settings')
        .update({
          pathway_data: pathwayData,
          pathway_id: pathwayIdToUse
        })
        .eq('user_id', userId);

      if (updateError) {
        console.error("Error updating Supabase cache:", updateError);
      } else {
        console.log("Supabase cache updated successfully");
      }

      // Return fresh data
      return new Response(JSON.stringify(pathwayData), { headers: corsHeaders, status: 200 });

    } catch (apiError) {
      console.error("Bland AI API call failed:", apiError);

      // -----------------------
      // Phase 1: Fallback to Supabase cache if API fails
      // -----------------------
      const { data: cachedData, error: cacheError } = await supabase
        .from('user_settings')
        .select('pathway_data')
        .eq('user_id', userId)
        .single();

      if (cacheError) {
        console.error("Error fetching cached data:", cacheError);
        return new Response(JSON.stringify({ error: "Bland AI fetch failed and no cached data found" }), { headers: corsHeaders, status: 500 });
      }

      if (cachedData?.pathway_data) {
        console.log("Returning cached pathway data due to API failure");
        return new Response(JSON.stringify(cachedData.pathway_data), { headers: corsHeaders, status: 200 });
      } else {
        return new Response(JSON.stringify({ error: "No cached pathway data available" }), { headers: corsHeaders, status: 404 });
      }
    }

  } catch (error) {
    console.error("Unexpected error:", error);
    return new Response(JSON.stringify({ error: error.message || "Unknown error" }), { headers: corsHeaders, status: 500 });
  }
});
