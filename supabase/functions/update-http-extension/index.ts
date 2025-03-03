
import { serve } from "https://deno.land/std@0.170.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.38.4";
import { corsHeaders } from "./utils/cors.ts";
import { createHttpExtension } from "./services/extensionService.ts";

serve(async (req: Request) => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const result = await createHttpExtension();
    
    return new Response(
      JSON.stringify({ 
        success: true, 
        message: "HTTP extension created successfully",
        details: result
      }),
      { 
        status: 200, 
        headers: { ...corsHeaders, "Content-Type": "application/json" } 
      }
    );
  } catch (error) {
    console.error("Error creating HTTP extension:", error);
    
    return new Response(
      JSON.stringify({ 
        success: false, 
        message: "Failed to create HTTP extension", 
        error: error.message 
      }),
      { 
        status: 500, 
        headers: { ...corsHeaders, "Content-Type": "application/json" } 
      }
    );
  }
});
