
export function logRequestInfo(req: Request) {
  console.log(`Request method: ${req.method}`);
  console.log(`Request URL: ${req.url}`);
  console.log(`Request headers:`, Object.fromEntries(req.headers));
  
  // Log the first few characters of the Authorization header if it exists
  const authHeader = req.headers.get('Authorization');
  if (authHeader) {
    const truncatedHeader = authHeader.substring(0, 20) + '...';
    console.log(`Authorization header present: ${truncatedHeader}`);
  } else {
    console.log('No Authorization header present');
  }
}

export function logEnvironmentCheck() {
  const stripeApiKey = Deno.env.get("STRIPE_API_KEY");
  const supabaseUrl = Deno.env.get("SUPABASE_URL") || '';
  const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || '';

  console.log("Environment check - STRIPE_API_KEY exists:", !!stripeApiKey);
  if (stripeApiKey) {
    console.log("STRIPE_API_KEY length:", stripeApiKey.length);
    console.log("STRIPE_API_KEY starts with:", stripeApiKey.substring(0, 10) + '...');
  }
  
  console.log("Environment check - SUPABASE_URL exists:", !!supabaseUrl);
  if (supabaseUrl) {
    console.log("SUPABASE_URL:", supabaseUrl);
  }
  
  console.log("Environment check - SUPABASE_SERVICE_ROLE_KEY exists:", !!supabaseServiceKey);
  if (supabaseServiceKey) {
    console.log("SUPABASE_SERVICE_ROLE_KEY length:", supabaseServiceKey.length);
    console.log("SUPABASE_SERVICE_ROLE_KEY starts with:", supabaseServiceKey.substring(0, 10) + '...');
  }

  return { stripeApiKey, supabaseUrl, supabaseServiceKey };
}
