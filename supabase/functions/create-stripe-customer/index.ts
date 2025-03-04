
import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
import { handleCors, corsHeaders } from "./utils/cors.ts";
import { logRequestInfo, logEnvironmentCheck } from "./utils/logger.ts";
import { parseRequestBody, createErrorResponse, checkEnvironmentVariables } from "./handlers/requestHandler.ts";
import { createSupabaseClient } from "./services/supabaseClient.ts";
import { checkExistingCustomer } from "./services/customerService.ts";
import { handleExistingCustomer, handleStripeIntegration, handleDirectAPI } from "./handlers/customerHandler.ts";
import { createSuccessResponse, createErrorResponse as createCustomerErrorResponse } from "./services/customerService.ts";
import { handleDiagnostic, createTestCustomerResponse, handleHttpPostFormatTest, handleTriggerHelperTest } from "./handlers/diagnosticHandler.ts";

serve(async (req) => {
  console.log("create-stripe-customer function invoked");
  
  // Handle CORS preflight requests
  const corsResponse = handleCors(req);
  if (corsResponse) return corsResponse;

  try {
    // Check for diagnostic requests
    const url = new URL(req.url);
    if (url.pathname.endsWith("/diagnostic")) {
      console.log("Diagnostic endpoint called");
      return handleDiagnostic();
    }
    
    // Add a new endpoint for http_post format diagnostics
    if (url.pathname.endsWith("/http-format")) {
      console.log("HTTP format test endpoint called");
      return handleHttpPostFormatTest();
    }
    
    // Add a new endpoint for trigger helper
    if (url.pathname.endsWith("/trigger-helper")) {
      console.log("Trigger helper endpoint called");
      return handleTriggerHelperTest();
    }
    
    // Handle test customer creation for manual testing
    if (url.pathname.endsWith("/test-customer") && req.method === "POST") {
      console.log("Test customer endpoint called");
      const { user, error: parseError } = await parseRequestBody(req);
      if (parseError) {
        return createErrorResponse(parseError);
      }
      
      // For testing purposes, return success with a fake customer ID
      const testCustomerId = `test_cus_${Date.now()}`;
      return createTestCustomerResponse(user.id, user.email, testCustomerId);
    }
    
    // Log request details
    logRequestInfo(req);
    
    // Parse request body with special handling for database trigger format
    const { user, error: parseError } = await parseRequestBody(req);
    if (parseError) {
      return createErrorResponse(parseError);
    }
    
    // Get environment variables
    const { stripeApiKey, supabaseUrl, supabaseServiceKey } = logEnvironmentCheck();
    
    // Check if environment variables are set
    const envError = checkEnvironmentVariables(stripeApiKey);
    if (envError) {
      return createErrorResponse(envError, 500);
    }

    // Create Supabase client
    const supabase = createSupabaseClient(supabaseUrl, supabaseServiceKey);
    
    // Check if Stripe integration tables exist
    console.log("Checking if Stripe integration tables exist");
    const { data: tableExists, error: tableCheckError } = await supabase
      .from('stripe_customers')
      .select('id')
      .limit(1);

    const useStripeIntegration = !tableCheckError && Array.isArray(tableExists);
    console.log("Using Supabase Stripe integration:", useStripeIntegration);

    if (useStripeIntegration) {
      // Check if customer already exists by email
      const existingCustomerId = await checkExistingCustomer(supabase, user.email);
      
      if (existingCustomerId) {
        // Handle existing customer
        const result = await handleExistingCustomer(supabase, user, existingCustomerId);
        
        if (result.success) {
          return createSuccessResponse(result.customer_id, result.method);
        } else {
          return createCustomerErrorResponse(result.message, result.error);
        }
      }
      
      // Try to create customer using Supabase Stripe integration
      const integrationResult = await handleStripeIntegration(supabase, user);
      
      if (integrationResult.success) {
        return createSuccessResponse(integrationResult.customer_id, integrationResult.method);
      }
      
      // If integration method fails, log and continue to direct API method
      console.log("Stripe integration method failed, falling back to direct API method");
    }
    
    // Fallback to direct API method
    const apiResult = await handleDirectAPI(supabase, user, stripeApiKey);
    
    if (apiResult.success) {
      return createSuccessResponse(apiResult.customer_id, apiResult.method);
    } else {
      return createCustomerErrorResponse(apiResult.message, apiResult.error);
    }
    
  } catch (error) {
    console.error("Unexpected error:", error);
    return new Response(
      JSON.stringify({ error: "Internal server error", details: error.message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
