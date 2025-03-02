
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export function useStripeBilling() {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const openBillingPortal = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("create-stripe-billing-session", {
        body: {},
      });

      if (error) throw new Error(error.message);
      if (!data?.url) throw new Error("No billing portal URL returned");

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
