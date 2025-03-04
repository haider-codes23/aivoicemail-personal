
export async function getStripeCustomerId(supabase: any, userId: string) {
  console.log("Getting Stripe customer ID for user:", userId);
  
  try {
    const { data: userSettings, error: settingsError } = await supabase
      .from('user_settings')
      .select('stripe_customer_id, user_id')
      .eq('user_id', userId)
      .maybeSingle();

    console.log("User settings query result:", userSettings ? "Found" : "Not found", 
      settingsError ? `Error: ${settingsError.message}` : "No error");

    if (settingsError) {
      console.error("Error getting stripe customer:", settingsError.message);
      throw new Error('Error getting stripe customer: ' + settingsError.message);
    }

    console.log("Stripe customer ID from DB:", userSettings?.stripe_customer_id || "Not found");
    return userSettings?.stripe_customer_id;
  } catch (error) {
    console.error("Unexpected error in getStripeCustomerId:", error);
    throw error;
  }
}

export async function updateUserSettings(supabase: any, userId: string, customerId: string) {
  console.log("Updating user settings with Stripe customer ID:", customerId);
  
  try {
    const { error: updateError } = await supabase
      .from('user_settings')
      .update({ stripe_customer_id: customerId })
      .eq('user_id', userId);
    
    if (updateError) {
      console.error("Error updating user_settings with Stripe customer ID:", updateError.message);
      throw new Error('Failed to update user settings with Stripe customer ID');
    }
    
    console.log("User settings updated successfully");
    return true;
  } catch (error) {
    console.error("Unexpected error in updateUserSettings:", error);
    throw error;
  }
}
