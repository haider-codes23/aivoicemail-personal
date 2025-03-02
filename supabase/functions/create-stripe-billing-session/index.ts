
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
    // Get authorization header
    const authorization = req.headers.get('Authorization');
    if (!authorization) {
      throw new Error('Missing authorization header');
    }

    // Get Supabase client with the user's JWT
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { global: { headers: { Authorization: authorization } } }
    );

    // Get the user from the JWT token
    const {
      data: { user },
      error: userError,
    } = await supabaseClient.auth.getUser();

    if (userError || !user) {
      throw new Error('Error getting user: ' + (userError?.message || 'User not found'));
    }

    // Get the user's Stripe customer ID
    const { data: userSettings, error: settingsError } = await supabaseClient
      .from('user_settings')
      .select('stripe_customer_id')
      .eq('user_id', user.id)
      .single();

    if (settingsError || !userSettings?.stripe_customer_id) {
      throw new Error('Error getting stripe customer: ' + (settingsError?.message || 'Customer ID not found'));
    }

    // Now create the billing portal session
    const stripeApiKey = Deno.env.get('STRIPE_API_KEY');
    if (!stripeApiKey) {
      throw new Error('Missing Stripe API key in environment');
    }

    const returnUrl = new URL(req.url).searchParams.get('returnUrl') || 'https://usecheslin.com/dashboard/account';

    // Create billing portal session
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
