
export function logRequestInfo(req: Request) {
  console.log(`Request method: ${req.method}`);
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
