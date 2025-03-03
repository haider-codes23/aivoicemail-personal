
import { corsHeaders } from "../utils/cors.ts";
import { UserData, CustomerCreationResult } from "../types/index.ts";
import { logUserSettingsUpdate } from "../utils/logger.ts";

export async function checkExistingCustomer(supabase: any, email: string) {
  console.log(`Checking if customer already exists for email: ${email}`);
  const { data: existingCustomer, error: existingCustomerError } = await supabase
    .from('stripe_customers')
    .select('id')
    .eq('email', email)
    .maybeSingle();

  if (existingCustomerError) {
    console.error("Error checking for existing customer:", existingCustomerError);
    return null;
  }
  
  if (existingCustomer?.id) {
    console.log(`Customer already exists with ID: ${existingCustomer.id}`);
    return existingCustomer.id;
  }
  
  return null;
}

export async function updateUserSettings(supabase: any, userId: string, customerId: string) {
  console.log(`Updating user_settings for user ID: ${userId} with Stripe customer ID: ${customerId}`);
  const { error: updateError } = await supabase
    .from("user_settings")
    .update({ stripe_customer_id: customerId })
    .eq("user_id", userId);

  if (updateError) {
    console.error("Error updating user settings:", updateError);
    logUserSettingsUpdate(userId, customerId, false);
    return false;
  }
  
  console.log("Successfully updated user_settings with Stripe customer ID");
  logUserSettingsUpdate(userId, customerId, true);
  return true;
}

export async function fetchUserProfile(supabase: any, userId: string) {
  console.log(`Fetching profile data for user ID: ${userId}`);
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("first_name, last_name, company_name")
    .eq("id", userId)
    .single();

  if (profileError) {
    console.error("Error fetching profile:", profileError);
    return null;
  }
  
  return profile;
}

export function generateCustomerName(userData: UserData): string {
  if (userData.company_name) {
    return userData.company_name;
  } else if (userData.first_name && userData.last_name) {
    return `${userData.first_name} ${userData.last_name}`;
  } else {
    return userData.email.split("@")[0];
  }
}

export async function createCustomerViaStripeIntegration(supabase: any, customerName: string, email: string) {
  console.log(`Creating Stripe customer with name: ${customerName}, email: ${email} using Supabase integration`);
  
  const { data: newCustomer, error: insertError } = await supabase
    .from('stripe_customers')
    .insert([
      { 
        name: customerName,
        email: email,
        description: `Customer for ${email}`
      }
    ])
    .select()
    .single();

  if (insertError) {
    console.error("Error creating Stripe customer through Supabase integration:", insertError);
    return null;
  }
  
  if (newCustomer?.id) {
    console.log(`Successfully created Stripe customer through Supabase integration: ${newCustomer.id}`);
    return newCustomer.id;
  }
  
  return null;
}

export async function createCustomerViaStripeAPI(customerName: string, email: string, STRIPE_API_KEY: string) {
  console.log(`Creating Stripe customer with name: ${customerName}, email: ${email} using direct API`);
  
  try {
    const stripeResponse = await fetch("https://api.stripe.com/v1/customers", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${STRIPE_API_KEY}`,
        "Content-Type": "application/x-www-form-urlencoded"
      },
      body: new URLSearchParams({
        name: customerName,
        email: email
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
        console.error("Could not parse Stripe error as JSON");
      }
      
      return null;
    }

    const stripeCustomer = await stripeResponse.json();
    console.log(`Successfully created Stripe customer via direct API: ${stripeCustomer.id}`);
    return stripeCustomer.id;
  } catch (error) {
    console.error("Exception during Stripe API call:", error);
    return null;
  }
}

export async function checkOrCreateUserSettings(supabase: any, userId: string, customerId: string, email: string) {
  console.log(`Checking if user_settings record exists for user ID: ${userId}`);
  const { data: userSettingsCheck, error: checkError } = await supabase
    .from("user_settings")
    .select("user_id, stripe_customer_id")
    .eq("user_id", userId)
    .single();
  
  if (checkError) {
    if (checkError.code === "PGRST116") {
      // Record not found, need to create it first
      console.log(`No user_settings record found for user ID: ${userId}, creating new record`);
      
      const { error: insertError } = await supabase
        .from("user_settings")
        .insert({ 
          user_id: userId, 
          stripe_customer_id: customerId,
          // Add default values for required fields to avoid null constraint violations
          booking_notification_phone: "",
          booking_notification_email: email
        });
        
      if (insertError) {
        console.error("Error creating user_settings record:", insertError);
        logUserSettingsUpdate(userId, customerId, false);
        return false;
      }
      
      console.log(`Successfully created user_settings with Stripe customer ID for user: ${userId}`);
      logUserSettingsUpdate(userId, customerId, true);
      return true;
    } else {
      console.error("Error checking user_settings:", checkError);
      return false;
    }
  } else {
    // Record exists, check if stripe_customer_id is already set
    if (userSettingsCheck.stripe_customer_id) {
      console.log(`User ${userId} already has Stripe customer ID: ${userSettingsCheck.stripe_customer_id}`);
      // If it's the same ID, no need to update
      if (userSettingsCheck.stripe_customer_id === customerId) {
        return true;
      }
    }
    
    // Update the record
    return await updateUserSettings(supabase, userId, customerId);
  }
}

export function createSuccessResponse(customerId: string, method: string): Response {
  return new Response(
    JSON.stringify({ 
      success: true, 
      message: `Stripe customer created successfully through ${method}`,
      customer_id: customerId,
      method: method
    }),
    { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
  );
}

export function createErrorResponse(error: string, details?: any): Response {
  return new Response(
    JSON.stringify({ error, details }),
    { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
  );
}
