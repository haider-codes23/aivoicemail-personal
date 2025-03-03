
import { corsHeaders } from "../utils/cors.ts";
import { UserData } from "../types/index.ts";

export async function parseRequestBody(req: Request): Promise<{user: UserData | null, error: string | null}> {
  try {
    const requestBody = await req.json();
    console.log("Request body parsed successfully:", JSON.stringify(requestBody));
    
    // Extract the user data from the request
    const { user } = requestBody;
    
    console.log("User data received:", user ? JSON.stringify(user) : "undefined");
    
    if (!user || !user.id || !user.email) {
      console.error("Missing required user data");
      return {
        user: null,
        error: "Missing required user data"
      };
    }
    
    return {
      user,
      error: null
    };
  } catch (parseError) {
    console.error("Error parsing request body:", parseError);
    return {
      user: null,
      error: "Invalid JSON in request body"
    };
  }
}

export function createErrorResponse(message: string, status = 400): Response {
  return new Response(
    JSON.stringify({ error: message }),
    { status, headers: { ...corsHeaders, "Content-Type": "application/json" } }
  );
}

export function checkEnvironmentVariables(STRIPE_API_KEY: string | undefined): string | null {
  if (!STRIPE_API_KEY) {
    console.error("Stripe API key not configured");
    return "Stripe API key not configured";
  }
  return null;
}
