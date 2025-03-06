
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";

export function useStripeBilling() {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const { session } = useAuth();

  const openBillingPortal = async () => {
    setIsLoading(true);
    try {
      if (!session) {
        toast({
          title: "Authentication Error",
          description: "You must be logged in to access billing",
          variant: "destructive",
        });
        setIsLoading(false);
        throw new Error("You must be logged in to access billing");
      }

      console.log("Calling create-stripe-billing-session function");
      console.log("User session:", !!session, "Access token:", !!session.access_token);
      
      const { data, error } = await supabase.functions.invoke("create-stripe-billing-session", {
        body: {},
        headers: {
          Authorization: `Bearer ${session.access_token}`
        }
      });

      console.log("Stripe billing session response:", { data, error });

      if (error) {
        console.error("Supabase function error:", error);
        toast({
          title: "Billing Portal Error",
          description: error.message || "Error accessing billing portal",
          variant: "destructive",
        });
        setIsLoading(false);
        return false;
      }
      
      if (!data?.url) {
        console.error("No billing portal URL returned", data);
        toast({
          title: "Billing Portal Error",
          description: "No billing portal URL returned",
          variant: "destructive",
        });
        setIsLoading(false);
        return false;
      }

      console.log("Redirecting to Stripe billing portal:", data.url);
      
      // Use window.location.href for reliable redirection
      window.location.href = data.url;
      return true;
    } catch (error) {
      console.error("Error opening billing portal:", error);
      toast({
        title: "Billing Portal Error",
        description: error.message || "Unexpected error accessing billing portal",
        variant: "destructive",
      });
      setIsLoading(false);
      return false;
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
        return false;
      }

      console.log("Calling create-report-call-trigger function");

      const { data, error } = await supabase.functions.invoke("create-report-call-trigger", {
        body: {},
        headers: {
          Authorization: `Bearer ${session.access_token}`
        }
      });

      console.log("Call reporting setup response:", data, error);

      if (error) {
        console.error("Error setting up call reporting:", error);
        toast({
          title: "Setup Error",
          description: error.message || "Error setting up call reporting",
          variant: "destructive",
        });
        setIsLoading(false);
        return false;
      }

      console.log("Call reporting setup response:", data);
      toast({
        title: "Success",
        description: "Call reporting to Stripe has been configured successfully",
      });
      return true;
    } catch (error) {
      console.error("Error setting up call reporting:", error);
      toast({
        title: "Setup Error",
        description: "Failed to setup call reporting to Stripe",
        variant: "destructive",
      });
      return false;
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
