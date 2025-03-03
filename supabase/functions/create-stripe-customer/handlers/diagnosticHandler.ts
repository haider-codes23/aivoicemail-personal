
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
    status: "running",
    http_extension: {
      message: "This diagnostic information will help determine how to call the edge function from the database trigger"
    }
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

// Add a new function to help determine the right format for the http_post call
export function handleHttpPostFormatTest(): Response {
  const supportedFormats = [
    {
      name: "Format 1",
      description: "http_post(url, jsonb_payload)",
      example: `
        PERFORM extensions.http_post(
          'https://nbilomktthuilfrrvokw.supabase.co/functions/v1/create-stripe-customer',
          jsonb_build_object(
            'user', jsonb_build_object(
              'id', new.id,
              'email', new.email
            )
          )
        );
      `
    },
    {
      name: "Format 2",
      description: "http_post(url, headers_as_string, body_as_string)",
      example: `
        PERFORM extensions.http_post(
          'https://nbilomktthuilfrrvokw.supabase.co/functions/v1/create-stripe-customer',
          'Authorization: Bearer ' || current_setting('supabase_functions.secret.service_role_key', true),
          '{"user":{"id":"' || new.id || '","email":"' || new.email || '"}}'
        );
      `
    },
    {
      name: "Format 3",
      description: "http_post(url, headers_as_jsonb, body_as_jsonb) - NOT CURRENTLY SUPPORTED",
      status: "This format is currently not supported according to the error messages"
    }
  ];
  
  return new Response(
    JSON.stringify({ 
      message: "Use one of these formats for calling the edge function from a PostgreSQL trigger",
      supported_formats: supportedFormats,
      current_error: "function extensions.http_post(text, jsonb, jsonb) does not exist"
    }),
    { 
      status: 200, 
      headers: { ...corsHeaders, "Content-Type": "application/json" } 
    }
  );
}

// Add a detailed test handler that shows the exact signature needed based on current error
export function handleTriggerHelperTest(): Response {
  // Based on the information provided that two formats are supported:
  // 1. http_post(character varying, jsonb)
  // 2. http_post(character varying, character varying, character varying)
  
  const helperInfo = {
    message: "Database Trigger Helper for create-stripe-customer",
    supported_formats: [
      {
        format_name: "Two argument format with JSON payload",
        signature: "http_post(character varying, jsonb)",
        trigger_example: `
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  -- Format 1: URL + JSON payload
  PERFORM extensions.http_post(
    'https://nbilomktthuilfrrvokw.supabase.co/functions/v1/create-stripe-customer',
    jsonb_build_object(
      'user', jsonb_build_object(
        'id', NEW.id,
        'email', NEW.email
      )
    )
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
        `
      },
      {
        format_name: "Three argument format with string headers and payload",
        signature: "http_post(character varying, character varying, character varying)",
        trigger_example: `
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  -- Format 2: URL + Headers string + Body string
  PERFORM extensions.http_post(
    'https://nbilomktthuilfrrvokw.supabase.co/functions/v1/create-stripe-customer',
    'Authorization: Bearer ' || current_setting('supabase_functions.secret.service_role_key', true),
    '{"user":{"id":"' || NEW.id || '","email":"' || NEW.email || '"}}'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
        `
      }
    ],
    testing_endpoints: {
      diagnostic: "/diagnostic - General environment info",
      http_format: "/http-format - HTTP format recommendations",
      test_customer: "/test-customer - Test customer creation (POST with user data)"
    }
  };
  
  return new Response(
    JSON.stringify(helperInfo),
    { 
      status: 200, 
      headers: { ...corsHeaders, "Content-Type": "application/json" } 
    }
  );
}
