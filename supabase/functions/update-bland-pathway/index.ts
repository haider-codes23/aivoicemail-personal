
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
  
  console.log("UPDATE-BLAND-PATHWAY function called");
  
  try {
    // Parse the request body
    const requestData = await req.json();
    console.log("Request parsed successfully:", JSON.stringify(requestData));
    
    const { pathwayId, userId, pathwayData } = requestData;
    
    console.log("Received pathwayId:", pathwayId);
    console.log("Received userId:", userId);
    
    if (!pathwayId || !userId || !pathwayData) {
      throw new Error("Missing required parameters: pathwayId, userId or pathwayData");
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
    
    // Store the pathway data in the user_settings table
    const { error: updateError } = await supabaseAdmin
      .from('user_settings')
      .update({
        pathway_data: pathwayData,
        updated_at: new Date().toISOString()
      })
      .eq('user_id', userId);
    
    if (updateError) {
      throw new Error(`Failed to update pathway data in database: ${updateError.message}`);
    }
    
    console.log("Successfully stored pathway_data in user_settings for user:", userId);
    
    // Check if we should also update the Bland AI API
    const updateBlandApi = requestData.updateBlandApi === true;
    
    if (updateBlandApi) {
      // Get the Bland AI API key from environment variables
      const blandApiKey = Deno.env.get("BLAND_AI_API_KEY");
      console.log("Bland AI API Key present:", blandApiKey ? "Yes" : "No");
      
      if (!blandApiKey) {
        throw new Error("Bland AI API key not found");
      }
      
      // Call the Bland AI API to update the pathway
      const blandApiUrl = `https://api.bland.ai/v1/pathway/${pathwayId}`;
      console.log("Calling Bland AI API URL:", blandApiUrl);
      
      const blandResponse = await fetch(blandApiUrl, {
        method: 'PUT',
        headers: {
          'Authorization': blandApiKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(pathwayData),
      });
      
      console.log("Bland AI API response status:", blandResponse.status);
      
      if (!blandResponse.ok) {
        const errorText = await blandResponse.text();
        throw new Error(`Bland AI API error: ${blandResponse.status} ${blandResponse.statusText} - ${errorText}`);
      }
      
      const blandData = await blandResponse.json();
      console.log("Bland API response:", blandData);
      
      return new Response(
        JSON.stringify({ 
          success: true, 
          message: "Pathway data updated in database and Bland AI API",
          blandResponse: blandData
        }),
        { 
          headers: { 
            ...corsHeaders,
            'Content-Type': 'application/json' 
          },
          status: 200 
        }
      );
    }
    
    // Return success message
    return new Response(
      JSON.stringify({ 
        success: true, 
        message: "Pathway data updated in database"
      }),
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
        success: false,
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
