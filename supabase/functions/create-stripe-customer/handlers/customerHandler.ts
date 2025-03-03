
import { UserData, CustomerCreationResult } from "../types/index.ts";
import { 
  checkExistingCustomer, 
  updateUserSettings, 
  fetchUserProfile, 
  generateCustomerName, 
  createCustomerViaStripeIntegration, 
  createCustomerViaStripeAPI,
  checkOrCreateUserSettings
} from "../services/customerService.ts";
import { 
  logCustomerCreationAttempt, 
  logCustomerCreationSuccess, 
  logCustomerCreationFailure 
} from "../utils/logger.ts";

export async function handleExistingCustomer(supabase: any, user: UserData, existingCustomerId: string): Promise<CustomerCreationResult> {
  console.log(`Customer already exists for user ${user.id} with ID: ${existingCustomerId}, updating user_settings`);
  
  const updated = await checkOrCreateUserSettings(supabase, user.id, existingCustomerId, user.email);
  
  if (!updated) {
    return {
      success: false,
      message: "Failed to update user settings with existing customer ID",
      error: "Database error"
    };
  }
  
  return {
    success: true,
    customer_id: existingCustomerId,
    method: "existing_customer",
  };
}

export async function handleStripeIntegration(supabase: any, user: UserData): Promise<CustomerCreationResult> {
  console.log("Attempting to create customer using Supabase Stripe integration");
  logCustomerCreationAttempt(user.id, user.email, "Supabase Stripe integration");
  
  try {
    const profile = await fetchUserProfile(supabase, user.id);
    
    // Combine user and profile data
    const userData = {
      ...user,
      ...profile
    };
    
    const customerName = generateCustomerName(userData);
    
    const customerId = await createCustomerViaStripeIntegration(supabase, customerName, user.email);
    
    if (customerId) {
      logCustomerCreationSuccess(customerId, "Supabase Stripe integration");
      
      // Update user_settings with the new Stripe customer ID
      const updated = await checkOrCreateUserSettings(supabase, user.id, customerId, user.email);
      
      if (!updated) {
        return {
          success: false,
          message: "Failed to update user settings after customer creation",
          error: "Database error",
          customer_id: customerId
        };
      }
      
      return {
        success: true,
        customer_id: customerId,
        method: "supabase_stripe_integration",
      };
    }
    
    logCustomerCreationFailure("No customer ID returned", "Supabase Stripe integration");
    return {
      success: false,
      message: "Failed to create customer using Supabase Stripe integration",
      error: "No customer ID returned"
    };
  } catch (error) {
    logCustomerCreationFailure(error, "Supabase Stripe integration");
    return {
      success: false,
      message: "Exception during customer creation via Supabase Stripe integration",
      error: error
    };
  }
}

export async function handleDirectAPI(supabase: any, user: UserData, stripeApiKey: string): Promise<CustomerCreationResult> {
  console.log("Attempting to create customer via direct API");
  logCustomerCreationAttempt(user.id, user.email, "Direct Stripe API");
  
  try {
    const profile = await fetchUserProfile(supabase, user.id);
    
    // Combine user and profile data
    const userData = {
      ...user,
      ...profile
    };
    
    const customerName = generateCustomerName(userData);
    
    const customerId = await createCustomerViaStripeAPI(customerName, user.email, stripeApiKey);
    
    if (customerId) {
      logCustomerCreationSuccess(customerId, "Direct Stripe API");
      
      // Update user_settings with the new Stripe customer ID
      const updated = await checkOrCreateUserSettings(supabase, user.id, customerId, user.email);
      
      if (!updated) {
        return {
          success: false,
          message: "Failed to update user settings after customer creation",
          error: "Database error",
          customer_id: customerId
        };
      }
      
      return {
        success: true,
        customer_id: customerId,
        method: "direct_stripe_api",
      };
    }
    
    logCustomerCreationFailure("No customer ID returned", "Direct Stripe API");
    return {
      success: false,
      message: "Failed to create customer using Direct Stripe API",
      error: "No customer ID returned"
    };
  } catch (error) {
    logCustomerCreationFailure(error, "Direct Stripe API");
    return {
      success: false,
      message: "Exception during customer creation via Direct Stripe API",
      error: error
    };
  }
}
