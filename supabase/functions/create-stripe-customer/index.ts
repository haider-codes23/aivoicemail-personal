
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
  console.log("create-stripe-customer function invoked");
  
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    console.log("Handling CORS preflight request");
    return new Response(null, { headers: corsHeaders });
  }
  
  try {
    // Log request details
    console.log(`Request method: ${req.method}`);
    console.log(`Request headers: ${JSON.stringify(Object.fromEntries(req.headers))}`);
    
    // Parse request body
    let requestBody;
    try {
      requestBody = await req.json();
      console.log("Request body parsed successfully:", JSON.stringify(requestBody));
    } catch (parseError) {
      console.error("Error parsing request body:", parseError);
      return new Response(
        JSON.stringify({ error: "Invalid JSON in request body" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }
    
    // Extract the user data from the request
    const { user } = requestBody;
    
    console.log("User data received:", user ? JSON.stringify(user) : "undefined");
    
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

    console.log("Environment check - STRIPE_API_KEY exists:", !!STRIPE_API_KEY);
    console.log("Environment check - SUPABASE_URL exists:", !!SUPABASE_URL);
    console.log("Environment check - SUPABASE_SERVICE_ROLE_KEY exists:", !!SUPABASE_SERVICE_ROLE_KEY);

    if (!STRIPE_API_KEY) {
      console.error("Stripe API key not configured");
      return new Response(
        JSON.stringify({ error: "Stripe API key not configured" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Create Supabase client
    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
    console.log("Supabase client created");

    // Get user profile data from the profiles table
    console.log(`Fetching profile data for user ID: ${user.id}`);
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("first_name, last_name, company_name")
      .eq("id", user.id)
      .single();

    if (profileError) {
      console.error("Error fetching profile:", profileError);
    } else {
      console.log("Profile data retrieved:", profile ? JSON.stringify(profile) : "null");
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
    try {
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

      console.log(`Stripe API response status: ${stripeResponse.status}`);
      
      if (!stripeResponse.ok) {
        const stripeErrorText = await stripeResponse.text();
        console.error("Stripe API error response:", stripeErrorText);
        
        try {
          const stripeError = JSON.parse(stripeErrorText);
          console.error("Stripe error details:", stripeError);
        } catch (e) {
          // If it's not valid JSON, just log the raw text
          console.error("Could not parse Stripe error as JSON");
        }
        
        return new Response(
          JSON.stringify({ error: "Failed to create Stripe customer", details: stripeErrorText }),
          { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      const stripeCustomer = await stripeResponse.json();
      console.log(`Successfully created Stripe customer: ${stripeCustomer.id}`);
      
      // Check if user_settings record exists before updating
      console.log(`Checking if user_settings record exists for user ID: ${userData.id}`);
      const { data: userSettingsCheck, error: checkError } = await supabase
        .from("user_settings")
        .select("user_id")
        .eq("user_id", userData.id)
        .single();
      
      if (checkError) {
        if (checkError.code === "PGRST116") {
          // Record not found, need to create it first
          console.log(`No user_settings record found for user ID: ${userData.id}, creating new record`);
          
          const { error: insertError } = await supabase
            .from("user_settings")
            .insert({ 
              user_id: userData.id, 
              stripe_customer_id: stripeCustomer.id,
              // Add default values for required fields to avoid null constraint violations
              booking_notification_phone: "",
              booking_notification_email: userData.email
            });
            
          if (insertError) {
            console.error("Error creating user_settings record:", insertError);
            return new Response(
              JSON.stringify({ error: "Failed to create user settings", details: insertError }),
              { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
            );
          }
          
          console.log(`Successfully created user_settings with Stripe customer ID for user: ${userData.id}`);
        } else {
          console.error("Error checking user_settings:", checkError);
          return new Response(
            JSON.stringify({ error: "Failed to check user settings", details: checkError }),
            { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }
      } else {
        // Record exists, update it
        console.log(`Updating user_settings with Stripe customer ID for user: ${userData.id}`);
        const { error: updateError } = await supabase
          .from("user_settings")
          .update({ stripe_customer_id: stripeCustomer.id })
          .eq("user_id", userData.id);

        if (updateError) {
          console.error("Error updating user settings:", updateError);
          return new Response(
            JSON.stringify({ error: "Failed to update user settings", details: updateError }),
            { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }
        
        console.log(`Successfully updated user_settings with Stripe customer ID for user: ${userData.id}`);
      }

      return new Response(
        JSON.stringify({ 
          success: true, 
          message: "Stripe customer created successfully",
          customer_id: stripeCustomer.id
        }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
      
    } catch (stripeError) {
      console.error("Exception during Stripe API call:", stripeError);
      return new Response(
        JSON.stringify({ error: "Stripe API call failed", details: stripeError.message }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }
  } catch (error) {
    console.error("Unexpected error:", error);
    return new Response(
      JSON.stringify({ error: "Internal server error", details: error.message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
