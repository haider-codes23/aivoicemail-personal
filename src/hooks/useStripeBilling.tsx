
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { useStripeCustomer } from "@/hooks/useStripeCustomer";

export function useStripeBilling() {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const { session } = useAuth();
  const { createOrGetStripeCustomer, currentCustomerId } = useStripeCustomer();

  const openBillingPortal = async () => {
    setIsLoading(true);
    try {
      if (!session) {
        toast({
          title: "Authentication Error",
          description: "You must be logged in to access billing",
          variant: "destructive",
        });
        throw new Error("You must be logged in to access billing");
      }

      // Ensure user has a Stripe customer ID
      let customerId = currentCustomerId;
      if (!customerId) {
        console.log("No Stripe customer ID found, creating one...");
        customerId = await createOrGetStripeCustomer();
        
        if (!customerId) {
          toast({
            title: "Billing Portal Error",
            description: "Failed to create or retrieve Stripe customer",
            variant: "destructive",
          });
          throw new Error("Failed to create or retrieve Stripe customer");
        }
      }

      // Log the token being used (first 10 chars only for security)
      console.log("Using access token:", `${session.access_token.substring(0, 10)}...`);
      console.log("Using customer ID:", customerId);

      const { data, error } = await supabase.functions.invoke("create-stripe-billing-session", {
        body: { customerId },
        headers: {
          Authorization: `Bearer ${session.access_token}`
        }
      });

      if (error) {
        console.error("Supabase function error:", error);
        toast({
          title: "Billing Portal Error",
          description: error.message || "Error accessing billing portal",
          variant: "destructive",
        });
        throw new Error(error.message || "Error accessing billing portal");
      }
      
      if (!data?.url) {
        console.error("No billing portal URL returned", data);
        toast({
          title: "Billing Portal Error",
          description: "No billing portal URL returned",
          variant: "destructive",
        });
        throw new Error("No billing portal URL returned");
      }

      console.log("Redirecting to Stripe billing portal:", data.url);
      
      // Redirect to the Stripe billing portal
      window.location.href = data.url;
    } catch (error) {
      console.error("Error opening billing portal:", error);
      setIsLoading(false);
      // Note: We're not throwing the error here anymore as we're handling it with toasts
      // This allows the component to stay mounted and functional even after errors
    }
  };

  // Function to manually invoke the create-report-call-trigger function
  const setupCallReporting = async () => {
    setIsLoading(true);
    try {
      if (!session) {
        toast({
          title: "Authentication Error",
          description: "You must be logged in to setup call reporting",
          variant: "destructive",
        });
        setIsLoading(false);
        return;
      }

      const { data, error } = await supabase.functions.invoke("create-report-call-trigger", {
        body: {},
        headers: {
          Authorization: `Bearer ${session.access_token}`
        }
      });

      if (error) {
        console.error("Error setting up call reporting:", error);
        toast({
          title: "Setup Error",
          description: error.message || "Error setting up call reporting",
          variant: "destructive",
        });
        setIsLoading(false);
        return;
      }

      console.log("Call reporting setup response:", data);
      toast({
        title: "Success",
        description: "Call reporting to Stripe has been configured successfully",
      });
    } catch (error) {
      console.error("Error setting up call reporting:", error);
      toast({
        title: "Setup Error",
        description: "Failed to setup call reporting to Stripe",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return {
    openBillingPortal,
    setupCallReporting,
    isLoading,
  };
}
