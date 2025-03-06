
import { corsHeaders } from "../utils/cors.ts";

export async function parseRequestBody(req: Request): Promise<{ user: any, error: string | null }> {
  try {
    // Check if this is a POST request
    if (req.method !== 'POST') {
      return {
        user: null,
        error: `Method ${req.method} not allowed. Only POST requests are supported.`
      };
    }

    let requestData: any;
    const contentType = req.headers.get('content-type') || '';
    
    // Parse the request body based on content type
    if (contentType.includes('application/json')) {
      try {
        requestData = await req.json();
        console.log("Parsed JSON request data:", JSON.stringify(requestData));
      } catch (e) {
        console.error("Error parsing JSON:", e);
        return { user: null, error: 'Error parsing request as JSON' };
      }
    } else {
      return { user: null, error: 'Unsupported content type. Please use application/json' };
    }

    // Handle different request formats
    let user = null;
    
    // Direct format from the UI
    if (requestData.userId && requestData.email) {
      console.log("Found direct UI format with userId and email");
      user = {
        id: requestData.userId,
        email: requestData.email,
        name: requestData.name || '',
        description: requestData.description || ''
      };
    }
    // Format from database trigger { user: { id, email } }
    else if (requestData.user && requestData.user.id && requestData.user.email) {
      console.log("Found database trigger format with user object");
      user = {
        id: requestData.user.id,
        email: requestData.user.email,
        name: requestData.user.name || '',
        description: requestData.user.description || ''
      };
    }
    // Format directly from useStripeCustomer hook
    else if (typeof requestData === 'object') {
      // Try to extract userId and email from the top level
      const potentialUserId = requestData.userId || requestData.user_id;
      const potentialEmail = requestData.email;
      
      if (potentialUserId && potentialEmail) {
        console.log("Found user information at top level");
        user = {
          id: potentialUserId,
          email: potentialEmail,
          name: requestData.name || '',
          description: requestData.description || ''
        };
      }
    }

    // If user information could not be extracted, return an error
    if (!user || !user.id || !user.email) {
      console.error("Could not extract user information from request:", JSON.stringify(requestData));
      return { user: null, error: 'Missing required user information (id and email) in request' };
    }

    console.log("Successfully extracted user information:", JSON.stringify(user));
    return { user, error: null };
  } catch (error) {
    console.error("Error in parseRequestBody:", error);
    return { user: null, error: error.message || 'Unknown error parsing request' };
  }
}

export function checkEnvironmentVariables(stripeApiKey?: string): string | null {
  if (!stripeApiKey) {
    console.error("STRIPE_API_KEY is not set in the environment");
    return 'STRIPE_API_KEY is not set in the environment';
  }
  return null;
}

export function createErrorResponse(message: string, status = 400): Response {
  return new Response(
    JSON.stringify({ error: message }),
    {
      status,
      headers: {
        ...corsHeaders,
        'Content-Type': 'application/json'
      }
    }
  );
}
