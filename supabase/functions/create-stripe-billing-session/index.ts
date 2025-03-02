
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.38.4";

// Define CORS headers for browser compatibility
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req: Request) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log("Stripe billing session function called");
    
    // Get authorization header
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      console.error("Missing authorization header");
      throw new Error('Missing authorization header');
    }

    console.log("Authorization header found:", authHeader.substring(0, 15) + "...");

    // Ensure proper format for service role auth
    const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
    
    if (!supabaseUrl || !supabaseServiceKey) {
      console.error("Missing Supabase configuration");
      throw new Error('Server configuration error');
    }

    // Create admin client with service role key
    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);
    
    // Verify the JWT token and get user info
    const token = authHeader.replace('Bearer ', '');
    console.log("Token extracted, verifying...");
    
    // Get the user ID from the JWT directly
    const { data: jwt, error: jwtError } = await supabaseAdmin.auth.getUser(token);
    
    if (jwtError || !jwt?.user) {
      console.error("Error verifying JWT:", jwtError?.message || "User not found");
      throw new Error('Error authenticating user: ' + (jwtError?.message || "User not found"));
    }
    
    const userId = jwt.user.id;
    console.log("User authenticated, ID:", userId);

    // Get the user's Stripe customer ID using the admin client
    const { data: userSettings, error: settingsError } = await supabaseAdmin
      .from('user_settings')
      .select('stripe_customer_id, user_id')
      .eq('user_id', userId)
      .maybeSingle();

    console.log("User settings query result:", userSettings ? "Found" : "Not found", settingsError ? `Error: ${settingsError.message}` : "No error");

    if (settingsError) {
      console.error("Error getting stripe customer:", settingsError.message);
      throw new Error('Error getting stripe customer: ' + settingsError.message);
    }

    // Check if we have a stripe customer ID
    if (!userSettings?.stripe_customer_id) {
      console.error("Customer ID not found for user:", userId);
      
      // Get user email from auth
      const email = jwt.user.email;
      if (!email) {
        throw new Error('User email not found');
      }
      
      console.log("Creating new Stripe customer for user:", userId);
      
      // Create a new Stripe customer
      const stripeApiKey = Deno.env.get('STRIPE_API_KEY');
      if (!stripeApiKey) {
        throw new Error('Missing Stripe API key');
      }
      
      try {
        // Create customer in Stripe
        const customerResponse = await fetch('https://api.stripe.com/v1/customers', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${stripeApiKey}`,
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: new URLSearchParams({
            'email': email,
            'metadata[user_id]': userId,
          }).toString(),
        });
        
        const customerResult = await customerResponse.json();
        
        if (!customerResponse.ok) {
          console.error('Stripe customer creation error:', customerResult);
          throw new Error(`Stripe error: ${customerResult.error?.message || 'Unknown error'}`);
        }
        
        const customerId = customerResult.id;
        console.log("Stripe customer created with ID:", customerId);
        
        // Update user settings with the new Stripe customer ID
        const { error: updateError } = await supabaseAdmin
          .from('user_settings')
          .update({ stripe_customer_id: customerId })
          .eq('user_id', userId);
        
        if (updateError) {
          console.error("Error updating user_settings with Stripe customer ID:", updateError.message);
          throw new Error('Failed to update user settings with Stripe customer ID');
        }
        
        // Use this customer ID for creating the billing portal session
        userSettings = { stripe_customer_id: customerId, user_id: userId };
      } catch (error) {
        console.error("Error creating Stripe customer:", error.message);
        throw new Error('Failed to create Stripe customer: ' + error.message);
      }
    }

    console.log("Stripe customer ID found:", userSettings.stripe_customer_id);

    // Now create the billing portal session
    const stripeApiKey = Deno.env.get('STRIPE_API_KEY');
    if (!stripeApiKey) {
      console.error("Missing Stripe API key");
      throw new Error('Missing Stripe API key in environment');
    }

    const returnUrl = new URL(req.url).searchParams.get('returnUrl') || 'https://usecheslin.com/dashboard/account';

    // Create billing portal session
    console.log("Creating Stripe billing portal session");
    const response = await fetch('https://api.stripe.com/v1/billing_portal/sessions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${stripeApiKey}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        'customer': userSettings.stripe_customer_id,
        'return_url': returnUrl,
      }).toString(),
    });

    const result = await response.json();

    if (!response.ok) {
      console.error('Stripe error:', result);
      throw new Error(`Stripe error: ${result.error?.message || 'Unknown error'}`);
    }

    console.log("Billing portal session created successfully");

    // Return the URL to the client
    return new Response(
      JSON.stringify({ url: result.url }),
      {
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
        status: 200,
      }
    );
  } catch (error) {
    console.error('Error:', error.message);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
        status: 400,
      }
    );
  }
});
