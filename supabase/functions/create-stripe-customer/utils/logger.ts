
export function logRequestInfo(req: Request) {
  console.log(`Request method: ${req.method}`);
  console.log(`Request URL: ${req.url}`);
  console.log(`Request headers: ${JSON.stringify(Object.fromEntries(req.headers))}`);
}

export function logEnvironmentCheck() {
  const stripeApiKey = Deno.env.get("STRIPE_API_KEY");
  const supabaseUrl = Deno.env.get("SUPABASE_URL") || '';
  const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || '';

  console.log("Environment check - STRIPE_API_KEY exists:", !!stripeApiKey);
  console.log("Environment check - SUPABASE_URL exists:", !!supabaseUrl);
  console.log("Environment check - SUPABASE_SERVICE_ROLE_KEY exists:", !!supabaseServiceKey);

  return { stripeApiKey, supabaseUrl, supabaseServiceKey };
}

export function logCustomerCreationAttempt(userId: string, email: string, method: string) {
  console.log(`Attempting to create Stripe customer via ${method} for user: ${userId}, email: ${email}`);
}

export function logCustomerCreationSuccess(customerId: string, method: string) {
  console.log(`Successfully created Stripe customer ID: ${customerId} via ${method}`);
}

export function logCustomerCreationFailure(error: any, method: string) {
  console.error(`Failed to create Stripe customer via ${method}:`, error);
  
  if (error && typeof error === 'object') {
    if (error.message) console.error(`Error message: ${error.message}`);
    if (error.stack) console.error(`Error stack: ${error.stack}`);
  }
}

export function logUserSettingsUpdate(userId: string, customerId: string, success: boolean) {
  if (success) {
    console.log(`Successfully updated user_settings for user ${userId} with Stripe customer ID: ${customerId}`);
  } else {
    console.error(`Failed to update user_settings for user ${userId} with Stripe customer ID: ${customerId}`);
  }
}

export function logDebug(message: string, data?: any) {
  console.log(`DEBUG: ${message}`);
  if (data !== undefined) {
    console.log(typeof data === 'object' ? JSON.stringify(data, null, 2) : data);
  }
}
