
import { corsHeaders } from "../utils/cors.ts";
import { UserData, CustomerCreationResult } from "../types/index.ts";
import * as customerService from "../services/customerService.ts";

export async function handleExistingCustomer(supabase: any, user: UserData, existingCustomerId: string): Promise<CustomerCreationResult> {
  // Update user_settings with the existing Stripe customer ID if not already set
  const updateSuccess = await customerService.updateUserSettings(supabase, user.id, existingCustomerId);
  
  if (!updateSuccess) {
    return {
      success: false,
      message: "Failed to update user settings with existing customer ID",
      error: "Database update error"
    };
  }
  
  return {
    success: true,
    message: "Stripe customer already exists and linked to user",
    customer_id: existingCustomerId,
    method: "supabase_integration"
  };
}

export async function handleStripeIntegration(supabase: any, user: UserData): Promise<CustomerCreationResult> {
  // Get user profile data
  const profile = await customerService.fetchUserProfile(supabase, user.id);
  
  // Create enhanced user data with profile info
  const userData: UserData = {
    id: user.id,
    email: user.email,
    first_name: profile?.first_name,
    last_name: profile?.last_name,
    company_name: profile?.company_name
  };
  
  // Generate customer name
  const customerName = customerService.generateCustomerName(userData);
  
  // Try to create customer through Supabase integration
  const customerId = await customerService.createCustomerViaStripeIntegration(
    supabase, 
    customerName,
    userData.email
  );
  
  if (!customerId) {
    return {
      success: false,
      message: "Failed to create customer through Supabase integration",
      error: "Stripe integration error"
    };
  }
  
  // Update user settings
  const updateSuccess = await customerService.updateUserSettings(supabase, user.id, customerId);
  
  if (!updateSuccess) {
    return {
      success: false,
      message: "Customer created but failed to update user settings",
      customer_id: customerId,
      error: "Database update error"
    };
  }
  
  return {
    success: true,
    message: "Stripe customer created successfully through Supabase integration",
    customer_id: customerId,
    method: "supabase_integration"
  };
}

export async function handleDirectAPI(
  supabase: any, 
  user: UserData, 
  STRIPE_API_KEY: string
): Promise<CustomerCreationResult> {
  // Get user profile data
  const profile = await customerService.fetchUserProfile(supabase, user.id);
  
  // Create enhanced user data with profile info
  const userData: UserData = {
    id: user.id,
    email: user.email,
    first_name: profile?.first_name,
    last_name: profile?.last_name,
    company_name: profile?.company_name
  };
  
  // Generate customer name
  const customerName = customerService.generateCustomerName(userData);
  
  // Create customer via direct Stripe API
  const customerId = await customerService.createCustomerViaStripeAPI(
    customerName,
    userData.email,
    STRIPE_API_KEY
  );
  
  if (!customerId) {
    return {
      success: false,
      message: "Failed to create customer through direct Stripe API",
      error: "Stripe API error"
    };
  }
  
  // Check if user_settings record exists and create/update as needed
  const settingsSuccess = await customerService.checkOrCreateUserSettings(
    supabase,
    userData.id,
    customerId,
    userData.email
  );
  
  if (!settingsSuccess) {
    return {
      success: false,
      message: "Customer created but failed to update user settings",
      customer_id: customerId,
      error: "Database update error"
    };
  }
  
  return {
    success: true,
    message: "Stripe customer created successfully through direct API",
    customer_id: customerId,
    method: "direct_api"
  };
}
