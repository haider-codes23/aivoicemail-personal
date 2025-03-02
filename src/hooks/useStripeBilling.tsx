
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
        console.error("No active session found");
        throw new Error("You must be logged in to access billing");
      }

      // Log the token being used (first 10 chars only for security)
      console.log("Using access token:", `${session.access_token.substring(0, 10)}...`);

      const { data, error } = await supabase.functions.invoke("create-stripe-billing-session", {
        body: {},
        headers: {
          Authorization: `Bearer ${session.access_token}`
        }
      });

      if (error) {
        console.error("Supabase function error:", error);
        throw new Error(error.message || "Error accessing billing portal");
      }
      
      if (!data?.url) {
        console.error("No billing portal URL returned", data);
        throw new Error("No billing portal URL returned");
      }

      console.log("Redirecting to Stripe billing portal:", data.url);
      
      // Redirect to the Stripe billing portal
      window.location.href = data.url;
    } catch (error) {
      console.error("Error opening billing portal:", error);
      toast({
        title: "Error",
        description: "Could not open billing portal. Please try again later.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return {
    openBillingPortal,
    isLoading,
  };
}
