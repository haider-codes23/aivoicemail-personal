
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { useUserSettings } from "@/hooks/useUserSettings";

export function useStripeCustomer() {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const { session, user } = useAuth();
  const { userSettings, refetchSettings } = useUserSettings();

  const createOrGetStripeCustomer = async () => {
    setIsLoading(true);
    try {
      if (!user?.id) {
        toast({
          title: "Authentication Error",
          description: "You must be logged in to access Stripe features",
          variant: "destructive",
        });
        return null;
      }

      // First check if the user already has a Stripe customer ID in user_settings
      if (userSettings?.stripe_customer_id) {
        console.log("User already has Stripe customer ID:", userSettings.stripe_customer_id);
        
        // Verify this customer exists in the stripe_customers table
        const { data: customerData, error: customerError } = await supabase
          .from('stripe_customers')
          .select('id')
          .eq('id', userSettings.stripe_customer_id)
          .single();
        
        if (customerData) {
          console.log("Verified stripe_customer exists in stripe_customers table");
          return userSettings.stripe_customer_id;
        }
        
        console.log("Customer ID in user_settings not found in stripe_customers table, will create new one");
      }

      // Get user profile data to use for customer creation
      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("first_name, last_name, company_name")
        .eq("id", user.id)
        .single();

      if (profileError) {
        console.error("Error fetching profile:", profileError);
        toast({
          title: "Profile Error",
          description: "Could not fetch user profile data",
          variant: "destructive",
        });
      }

      // Create customer name based on available data
      let customerName = "";
      if (profile?.company_name) {
        customerName = profile.company_name;
      } else if (profile?.first_name && profile?.last_name) {
        customerName = `${profile.first_name} ${profile.last_name}`;
      } else {
        // If no name is available, use the email as a fallback
        customerName = user.email?.split("@")[0] || "Customer";
      }

      console.log("Creating Stripe customer with name:", customerName);

      // Function to insert a new customer directly into stripe_customers table
      // This will trigger Supabase's Stripe integration to create the customer in Stripe
      const { data: newCustomer, error: insertError } = await supabase
        .from('stripe_customers')
        .insert([
          { 
            name: customerName,
            email: user.email,
            description: `Customer for ${user.email}`
          }
        ])
        .select()
        .single();

      if (insertError) {
        console.error("Error creating Stripe customer:", insertError);
        toast({
          title: "Stripe Error",
          description: "Could not create Stripe customer",
          variant: "destructive",
        });
        return null;
      }

      console.log("Successfully created Stripe customer:", newCustomer);
      
      // Update user_settings with the new Stripe customer ID
      if (newCustomer?.id) {
        const { error: updateError } = await supabase
          .from("user_settings")
          .update({ stripe_customer_id: newCustomer.id })
          .eq("user_id", user.id);

        if (updateError) {
          console.error("Error updating user settings with Stripe customer ID:", updateError);
        } else {
          console.log("Updated user_settings with Stripe customer ID:", newCustomer.id);
          // Refresh user settings to get the updated data
          await refetchSettings();
        }
        
        return newCustomer.id;
      }
      
      return null;
    } catch (error) {
      console.error("Unexpected error in createOrGetStripeCustomer:", error);
      toast({
        title: "Stripe Integration Error",
        description: "An unexpected error occurred",
        variant: "destructive",
      });
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  const getStripeCustomerDetails = async (customerId?: string) => {
    try {
      const customerIdToUse = customerId || userSettings?.stripe_customer_id;
      
      if (!customerIdToUse) {
        console.log("No Stripe customer ID available");
        return null;
      }

      const { data, error } = await supabase
        .from('stripe_customers')
        .select('*')
        .eq('id', customerIdToUse)
        .single();

      if (error) {
        console.error("Error fetching Stripe customer details:", error);
        return null;
      }

      return data;
    } catch (error) {
      console.error("Unexpected error in getStripeCustomerDetails:", error);
      return null;
    }
  };

  return {
    createOrGetStripeCustomer,
    getStripeCustomerDetails,
    isLoading,
    currentCustomerId: userSettings?.stripe_customer_id
  };
}
