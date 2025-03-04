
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
    
    // Format 3: Alternative trigger format with record property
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
    
    // Format 4: HTTP extension format which might wrap everything in "content"
    if (body.content) {
      console.log("Found potential HTTP extension format");
      try {
        // If content is a string, try to parse it as JSON
        const contentData = typeof body.content === 'string' 
          ? JSON.parse(body.content) 
          : body.content;
        
        // Check for user in the content
        if (contentData.user && contentData.user.id && contentData.user.email) {
          console.log("Found user data in content.user format");
          return {
            user: contentData.user,
            error: null
          };
        }
        
        // Check for direct properties in content
        if (contentData.id && contentData.email) {
          console.log("Found user data in content direct format");
          return {
            user: {
              id: contentData.id,
              email: contentData.email
            },
            error: null
          };
        }
        
        // Check for record in content
        if (contentData.record && (contentData.record.id || contentData.record.user_id) && contentData.record.email) {
          console.log("Found user data in content.record format");
          return {
            user: {
              id: contentData.record.id || contentData.record.user_id,
              email: contentData.record.email
            },
            error: null
          };
        }
      } catch (error) {
        console.error("Error parsing content property:", error);
      }
    }
    
    // Last attempt - look for any shape with id and email at any level
    console.log("Attempting deep search for user data in request");
    try {
      const findUserData = (obj: any): any => {
        if (!obj || typeof obj !== 'object') return null;
        
        // Check if this object has what we need
        if ((obj.id || obj.user_id) && obj.email) {
          return {
            id: obj.id || obj.user_id,
            email: obj.email
          };
        }
        
        // Check nested properties
        for (const key in obj) {
          if (obj[key] && typeof obj[key] === 'object') {
            const result = findUserData(obj[key]);
            if (result) return result;
          }
        }
        
        return null;
      };
      
      const userData = findUserData(body);
      if (userData) {
        console.log("Found user data through deep search:", userData);
        return {
          user: userData,
          error: null
        };
      }
    } catch (error) {
      console.error("Error in deep search for user data:", error);
    }
    
    // If we got here, we couldn't find valid user data
    console.error("Could not find valid user data in request. Full body:", JSON.stringify(body));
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
