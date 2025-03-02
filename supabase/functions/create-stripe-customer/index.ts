
import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.48.1";

// Set up CORS headers for browser requests
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface UserData {
  id: string;
  email: string;
  first_name?: string;
  last_name?: string;
  company_name?: string;
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }
  
  try {
    // Extract the user data from the request
    const { user } = await req.json();
    
    console.log("Received create-stripe-customer request for user:", user?.id);
    
    if (!user || !user.id || !user.email) {
      console.error("Missing required user data");
      return new Response(
        JSON.stringify({ error: "Missing required user data" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Get environment variables
    const STRIPE_API_KEY = Deno.env.get("STRIPE_API_KEY");
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL") || "";
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";

    if (!STRIPE_API_KEY) {
      console.error("Stripe API key not configured");
      return new Response(
        JSON.stringify({ error: "Stripe API key not configured" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Create Supabase client
    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    // Get user profile data from the profiles table
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("first_name, last_name, company_name")
      .eq("id", user.id)
      .single();

    if (profileError) {
      console.error("Error fetching profile:", profileError);
    }

    const userData: UserData = {
      id: user.id,
      email: user.email,
      first_name: profile?.first_name,
      last_name: profile?.last_name,
      company_name: profile?.company_name
    };

    // Create customer name based on available data
    let customerName = "";
    if (userData.company_name) {
      customerName = userData.company_name;
    } else if (userData.first_name && userData.last_name) {
      customerName = `${userData.first_name} ${userData.last_name}`;
    } else {
      // If no name is available, use the email as a fallback
      customerName = userData.email.split("@")[0];
    }

    console.log(`Creating Stripe customer with name: ${customerName}, email: ${userData.email}`);

    // Create a Stripe customer
    const stripeResponse = await fetch("https://api.stripe.com/v1/customers", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${STRIPE_API_KEY}`,
        "Content-Type": "application/x-www-form-urlencoded"
      },
      body: new URLSearchParams({
        name: customerName,
        email: userData.email
      }).toString()
    });

    if (!stripeResponse.ok) {
      const stripeError = await stripeResponse.text();
      console.error("Stripe API error:", stripeError);
      return new Response(
        JSON.stringify({ error: "Failed to create Stripe customer" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const stripeCustomer = await stripeResponse.json();
    console.log(`Successfully created Stripe customer: ${stripeCustomer.id}`);
    
    // Update the user_settings table with the Stripe customer ID
    const { error: updateError } = await supabase
      .from("user_settings")
      .update({ stripe_customer_id: stripeCustomer.id })
      .eq("user_id", userData.id);

    if (updateError) {
      console.error("Error updating user settings:", updateError);
      return new Response(
        JSON.stringify({ error: "Failed to update user settings" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log(`Successfully updated user_settings with Stripe customer ID for user: ${userData.id}`);

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: "Stripe customer created successfully",
        customer_id: stripeCustomer.id
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Unexpected error:", error);
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
