
import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
import { corsHeaders } from "./utils/cors.ts";
import { updateHttpExtension } from "./services/extensionService.ts";

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log("Received request to update HTTP extension");
    
    // Process the extension update
    const result = await updateHttpExtension();
    
    // Return appropriate response based on result
    return new Response(JSON.stringify(result), {
      headers: {
        ...corsHeaders,
        'Content-Type': 'application/json'
      },
      status: result.success ? 200 : 500
    });
  } catch (error) {
    console.error("Unhandled error in update-http-extension function:", error);
    
    return new Response(JSON.stringify({
      success: false,
      message: "An unexpected error occurred",
      error: error.message
    }), {
      headers: {
        ...corsHeaders,
        'Content-Type': 'application/json'
      },
      status: 500
    });
  }
});
