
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
    console.log("Auth token retrieved:", !!token);
    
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
    console.log("Supabase admin client created");
    
    // Verify the JWT token and get user info
    console.log("Verifying user token...");
    const user = await verifyUserToken(supabaseAdmin, token);
    console.log("User verified:", user.id);
    const userId = user.id;
    
    // Get the user's Stripe customer ID or create a new one
    console.log("Getting stripe customer ID for user:", userId);
    let customerId = await getStripeCustomerId(supabaseAdmin, userId);
    console.log("Retrieved customer ID:", customerId);
    
    if (!customerId) {
      console.log("No Stripe customer ID found, creating a new one");
      
      if (!user.email) {
        console.error("User email not found");
        throw new Error('User email not found');
      }
      
      // Create a new Stripe customer
      console.log("Creating new Stripe customer for email:", user.email);
      customerId = await createStripeCustomer(user.email, userId, stripeApiKey);
      console.log("New Stripe customer created:", customerId);
      
      // Update user settings with the new Stripe customer ID
      console.log("Updating user settings with new customer ID");
      await updateUserSettings(supabaseAdmin, userId, customerId);
      console.log("User settings updated successfully");
    }

    console.log("Stripe customer ID found:", customerId);
    
    // Get return URL from query params or use default
    const returnUrl = new URL(req.url).searchParams.get('returnUrl') || 'https://usecheslin.com/dashboard/account';
    console.log("Return URL:", returnUrl);
    
    // Create billing portal session
    console.log("Creating billing portal session for customer:", customerId);
    const result = await createBillingPortalSession(customerId, returnUrl, stripeApiKey);
    console.log("Billing portal session created, URL available:", !!result?.url);
    
    // Return the URL to the client
    console.log("Returning success response with URL");
    return createSuccessResponse(result.url);
    
  } catch (error) {
    console.error('Error in create-stripe-billing-session:', error.message);
    console.error('Error stack:', error.stack);
    return createErrorResponse(error.message);
  }
});
