
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

// Define CORS headers for all responses
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }
  
  console.log("GET-BLAND-PATHWAY function called");
  
  try {
    // Parse the request body
    const requestData = await req.json();
    console.log("Request parsed successfully:", JSON.stringify(requestData));
    
    const { pathwayId, userId } = requestData;
    
    console.log("Received pathwayId:", pathwayId);
    console.log("Received userId:", userId);
    
    if (!pathwayId || !userId) {
      throw new Error("Missing required parameters: pathwayId or userId");
    }
    
    // Initialize Supabase client
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    
    console.log("Creating Supabase client with URL:", supabaseUrl ? "URL present" : "URL missing");
    console.log("Service role key present:", supabaseKey ? "Yes" : "No");
    
    if (!supabaseUrl || !supabaseKey) {
      throw new Error("Supabase configuration is missing");
    }
    
    const supabaseAdmin = createClient(supabaseUrl, supabaseKey);
    
    // First check if we have pathway data stored in user settings
    const { data: settingsData, error: settingsError } = await supabaseAdmin
      .from('user_settings')
      .select('pathway_data')
      .eq('user_id', userId)
      .single();
    
    // If we have valid pathway data stored, return it
    if (settingsData?.pathway_data) {
      console.log("Using cached pathway data from user_settings");
      
      return new Response(
        JSON.stringify(settingsData.pathway_data),
        { 
          headers: { 
            ...corsHeaders,
            'Content-Type': 'application/json' 
          },
          status: 200 
        }
      );
    }
    
    // If we don't have stored data, fetch from Bland AI API
    console.log("No cached pathway data found, fetching from Bland AI");
    
    // Get the Bland AI API key from environment variables
    const blandApiKey = Deno.env.get("BLAND_AI_API_KEY");
    console.log("Bland AI API Key present:", blandApiKey ? "Yes" : "No");
    
    if (!blandApiKey) {
      throw new Error("Bland AI API key not found");
    }
    
    // Call the Bland AI API to get the pathway data
    const blandApiUrl = `https://api.bland.ai/v1/pathway/${pathwayId}/version/2`;
    console.log("Calling Bland AI API URL:", blandApiUrl);
    
    const response = await fetch(blandApiUrl, {
      method: 'GET',
      headers: {
        'Authorization': blandApiKey,
        'Content-Type': 'application/json',
      },
    });
    
    console.log("Bland AI API response status:", response.status);
    
    if (!response.ok) {
      throw new Error(`Bland AI API error: ${response.status} ${response.statusText}`);
    }
    
    const blandData = await response.json();
    console.log("Bland API response parsed successfully");
    
    // Extract the pathway data from the Bland AI response
    const pathwayData = {
      nodes: blandData.nodes || [],
      edges: blandData.edges || [],
    };
    
    console.log("Number of nodes:", pathwayData.nodes.length);
    console.log("Number of edges:", pathwayData.edges.length);
    
    if (pathwayData.nodes.length > 0) {
      console.log("First node ID:", pathwayData.nodes[0].id);
    }
    
    // Check if any node has globalConfig
    const globalConfigNodeIndex = pathwayData.nodes.findIndex(node => 
      node.globalConfig || (node.data && node.data.globalConfig)
    );
    
    if (globalConfigNodeIndex !== -1) {
      console.log("Found globalConfig in node at index:", globalConfigNodeIndex);
      // Extract globalConfig and add it to the root level
      const globalConfigNode = pathwayData.nodes[globalConfigNodeIndex];
      pathwayData.globalConfig = globalConfigNode.globalConfig || globalConfigNode.data?.globalConfig;
    }
    
    // Store the pathway data in the user_settings table for future use
    const { error: updateError } = await supabaseAdmin
      .from('user_settings')
      .update({
        pathway_data: pathwayData,
        updated_at: new Date().toISOString()
      })
      .eq('user_id', userId);
    
    if (updateError) {
      console.error("Error storing pathway data:", updateError);
    } else {
      console.log("Successfully stored pathway_data in user_settings for user:", userId);
    }
    
    // Return the pathway data
    return new Response(
      JSON.stringify(pathwayData),
      { 
        headers: { 
          ...corsHeaders,
          'Content-Type': 'application/json' 
        },
        status: 200 
      }
    );
    
  } catch (error) {
    console.error("Error:", error);
    
    return new Response(
      JSON.stringify({ 
        error: error.message,
        details: error.stack
      }),
      { 
        headers: { 
          ...corsHeaders,
          'Content-Type': 'application/json' 
        },
        status: 500 
      }
    );
  }
});
