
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
    // Parse the request
    const { pathwayId, userId } = await req.json();

    if (!userId) {
      return new Response(
        JSON.stringify({ error: "User ID is required" }),
        { headers: corsHeaders, status: 400 }
      );
    }

    // Create Supabase client
    const supabaseUrl = Deno.env.get("SUPABASE_URL") || "";
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // If no pathwayId was provided, get it from user settings
    let pathwayIdToUse = pathwayId;
    if (!pathwayIdToUse) {
      const { data: userSettings, error: settingsError } = await supabase
        .from('user_settings')
        .select('pathway_id')
        .eq('user_id', userId)
        .single();

      if (settingsError) {
        console.error("Error fetching user settings:", settingsError);
        return new Response(
          JSON.stringify({ error: "Failed to retrieve pathway ID from user settings" }),
          { headers: corsHeaders, status: 500 }
        );
      }

      pathwayIdToUse = userSettings?.pathway_id;
      if (!pathwayIdToUse) {
        return new Response(
          JSON.stringify({ error: "No pathway ID found for this user" }),
          { headers: corsHeaders, status: 404 }
        );
      }
    }

    // Call Bland AI API to get pathway data
    const blandApiUrl = `https://api.bland.ai/v1/pathway/${pathwayIdToUse}/version/2`;
    
    let blandResponse;
    try {
      blandResponse = await fetch(blandApiUrl, {
        method: "GET",
        headers: {
          "authorization": BLAND_AI_API_KEY,
          "Content-Type": "application/json"
        }
      });
      
      if (!blandResponse.ok) {
        const errorText = await blandResponse.text();
        throw new Error(`Bland AI API error: ${blandResponse.status} ${errorText}`);
      }
      
      const pathwayData = await blandResponse.json();
      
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
