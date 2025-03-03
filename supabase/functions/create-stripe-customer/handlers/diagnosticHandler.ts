
import { corsHeaders } from "../utils/cors.ts";
import { CustomerCreationResult } from "../types/index.ts";
import { logEnvironmentCheck } from "../utils/logger.ts";

export function handleDiagnostic(): Response {
  // Get environment variables and log their presence
  const { stripeApiKey, supabaseUrl, supabaseServiceKey } = logEnvironmentCheck();
  
  const diagnosticInfo = {
    timestamp: new Date().toISOString(),
    environment: {
      stripeApiKeyPresent: !!stripeApiKey,
      supabaseUrlPresent: !!supabaseUrl,
      supabaseServiceKeyPresent: !!supabaseServiceKey,
    },
    function: "create-stripe-customer",
    status: "running"
  };
  
  return new Response(
    JSON.stringify(diagnosticInfo),
    { 
      status: 200, 
      headers: { ...corsHeaders, "Content-Type": "application/json" } 
    }
  );
}

export function createTestCustomerResponse(userId: string, email: string, customerId: string): Response {
  const result: CustomerCreationResult = {
    success: true,
    customer_id: customerId,
    method: "manual-test",
    message: `Successfully created test customer for user ${userId} with email ${email}`
  };
  
  return new Response(
    JSON.stringify(result),
    { 
      status: 200, 
      headers: { ...corsHeaders, "Content-Type": "application/json" } 
    }
  );
}
