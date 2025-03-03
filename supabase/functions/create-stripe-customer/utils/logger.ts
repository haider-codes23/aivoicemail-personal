
export function logRequestInfo(req: Request) {
  console.log(`Request method: ${req.method}`);
  console.log(`Request headers: ${JSON.stringify(Object.fromEntries(req.headers))}`);
}

export function logEnvironmentCheck() {
  const STRIPE_API_KEY = Deno.env.get("STRIPE_API_KEY");
  const SUPABASE_URL = Deno.env.get("SUPABASE_URL") || "";
  const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";

  console.log("Environment check - STRIPE_API_KEY exists:", !!STRIPE_API_KEY);
  console.log("Environment check - SUPABASE_URL exists:", !!SUPABASE_URL);
  console.log("Environment check - SUPABASE_SERVICE_ROLE_KEY exists:", !!SUPABASE_SERVICE_ROLE_KEY);

  return { STRIPE_API_KEY, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY };
}
