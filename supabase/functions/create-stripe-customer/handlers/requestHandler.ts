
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
    
    // Check for different request formats
    
    // Format 1: Direct format with user object at top level
    if (body.user && body.user.id && body.user.email) {
      console.log("Found user data in standard format");
      return { 
        user: body.user,
        error: null
      };
    }
    
    // Format 2: Database trigger format where user might be nested
    if (body.id && body.email) {
      console.log("Found user data in direct format");
      return { 
        user: {
          id: body.id,
          email: body.email
        },
        error: null
      };
    }
    
    // Format 3: Alternative trigger format
    if (body.record && (body.record.id || body.record.user_id) && body.record.email) {
      console.log("Found user data in record format");
      return { 
        user: {
          id: body.record.id || body.record.user_id,
          email: body.record.email
        },
        error: null
      };
    }
    
    // If we got here, we couldn't find valid user data
    console.error("Could not find valid user data in request:", body);
    return { 
      error: "Missing required user information (id and email) in request",
      user: null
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
