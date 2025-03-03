
import { corsHeaders } from "../utils/cors.ts";

export async function parseRequestBody(req: Request) {
  try {
    const contentType = req.headers.get('content-type') || '';
    
    if (!contentType.includes('application/json')) {
      return { 
        error: "Invalid content type. Expected application/json",
        user: null
      };
    }
    
    const body = await req.json();
    console.log("Request body:", JSON.stringify(body));
    
    // Check if user object is provided in the request
    if (!body.user || !body.user.id || !body.user.email) {
      return { 
        error: "Missing required user information (id and email) in request",
        user: null
      };
    }
    
    return { 
      user: body.user,
      error: null
    };
  } catch (error) {
    console.error("Error parsing request body:", error);
    return { 
      error: `Error parsing request body: ${error.message}`, 
      user: null
    };
  }
}

export function checkEnvironmentVariables(STRIPE_API_KEY: string | undefined) {
  if (!STRIPE_API_KEY) {
    console.error("STRIPE_API_KEY is not set");
    return "Missing STRIPE_API_KEY environment variable";
  }
  return null;
}

export function createErrorResponse(message: string, status = 400): Response {
  return new Response(
    JSON.stringify({ error: message }),
    { 
      status: status, 
      headers: { ...corsHeaders, "Content-Type": "application/json" } 
    }
  );
}
