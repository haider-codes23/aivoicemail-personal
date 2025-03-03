
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { handleCors } from "./utils/cors.ts";
import { logRequestInfo, logEnvironmentCheck } from "./utils/logger.ts";
import { createSupabaseClient } from "./services/supabaseClient.ts";
import { createStripeCustomer, createBillingPortalSession, createSuccessResponse, createErrorResponse } from "./services/stripeService.ts";
import { getStripeCustomerId, updateUserSettings } from "./services/userService.ts";
import { verifyUserToken, getAuthToken } from "./handlers/authHandler.ts";

serve(async (req: Request) => {
  // Handle CORS preflight requests
  const corsResponse = handleCors(req);
  if (corsResponse) return corsResponse;

  try {
    console.log("Stripe billing session function called");
    
    // Log request info
    logRequestInfo(req);
    
    // Get and verify the auth token
    const token = getAuthToken(req);
    
    // Get environment variables
    const { stripeApiKey, supabaseUrl, supabaseServiceKey } = logEnvironmentCheck();
    
    if (!supabaseUrl || !supabaseServiceKey) {
      console.error("Missing Supabase configuration");
      throw new Error('Server configuration error');
    }

    if (!stripeApiKey) {
      console.error("Missing Stripe API key");
      throw new Error('Missing Stripe API key in environment');
    }

    // Create admin client with service role key
    const supabaseAdmin = createSupabaseClient(supabaseUrl, supabaseServiceKey);
    
    // Verify the JWT token and get user info
    const user = await verifyUserToken(supabaseAdmin, token);
    const userId = user.id;
    
    // Get the user's Stripe customer ID or create a new one
    let customerId = await getStripeCustomerId(supabaseAdmin, userId);
    
    if (!customerId) {
      console.log("No Stripe customer ID found, creating a new one");
      
      if (!user.email) {
        throw new Error('User email not found');
      }
      
      // Create a new Stripe customer
      customerId = await createStripeCustomer(user.email, userId, stripeApiKey);
      
      // Update user settings with the new Stripe customer ID
      await updateUserSettings(supabaseAdmin, userId, customerId);
    }

    console.log("Stripe customer ID found:", customerId);
    
    // Get return URL from query params or use default
    const returnUrl = new URL(req.url).searchParams.get('returnUrl') || 'https://usecheslin.com/dashboard/account';
    
    // Create billing portal session
    const result = await createBillingPortalSession(customerId, returnUrl, stripeApiKey);
    
    // Return the URL to the client
    return createSuccessResponse(result.url);
    
  } catch (error) {
    console.error('Error:', error.message);
    return createErrorResponse(error.message);
  }
});
