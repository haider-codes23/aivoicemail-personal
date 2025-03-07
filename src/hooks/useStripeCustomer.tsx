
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
        setIsLoading(false);
        return null;
      }

      // First check if the user already has a Stripe customer ID in user_settings
      if (userSettings?.stripe_customer_id) {
        console.log("User already has Stripe customer ID:", userSettings.stripe_customer_id);
        setIsLoading(false);
        return userSettings.stripe_customer_id;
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

      console.log("Creating Stripe customer via Edge Function with name:", customerName);

      // Use the edge function to create a Stripe customer with the correct format
      const { data: newCustomer, error: createError } = await supabase.functions.invoke("create-stripe-customer", {
        body: { 
          userId: user.id,
          email: user.email,
          name: customerName,
          description: `Customer for ${user.email}`
        },
        headers: {
          Authorization: `Bearer ${session?.access_token}`
        }
      });

      if (createError) {
        console.error("Error creating Stripe customer via edge function:", createError);
        toast({
          title: "Stripe Error",
          description: "Could not create Stripe customer",
          variant: "destructive",
        });
        setIsLoading(false);
        return null;
      }

      console.log("Successfully created Stripe customer:", newCustomer);
      
      // Update user_settings with the new Stripe customer ID
      if (newCustomer?.customer_id) {
        const { error: updateError } = await supabase
          .from("user_settings")
          .update({ stripe_customer_id: newCustomer.customer_id })
          .eq("user_id", user.id);

        if (updateError) {
          console.error("Error updating user settings with Stripe customer ID:", updateError);
        } else {
          console.log("Updated user_settings with Stripe customer ID:", newCustomer.customer_id);
          // Refresh user settings to get the updated data
          await refetchSettings();
        }
        
        setIsLoading(false);
        return newCustomer.customer_id;
      }
      
      setIsLoading(false);
      return null;
    } catch (error) {
      console.error("Unexpected error in createOrGetStripeCustomer:", error);
      toast({
        title: "Stripe Integration Error",
        description: "An unexpected error occurred",
        variant: "destructive",
      });
      setIsLoading(false);
      return null;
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
