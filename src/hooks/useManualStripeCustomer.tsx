
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";

export function useManualStripeCustomer() {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const { user } = useAuth();

  const createStripeCustomer = async () => {
    if (!user) {
      toast({
        title: "Not logged in",
        description: "You need to be logged in to create a Stripe customer",
        variant: "destructive"
      });
      return null;
    }

    setIsLoading(true);
    try {
      // First check the diagnostic endpoint
      const diagnosticResponse = await fetch(
        'https://nbilomktthuilfrrvokw.supabase.co/functions/v1/create-stripe-customer/diagnostic'
      );
      
      const diagnosticResult = await diagnosticResponse.json();
      console.log("Stripe customer function diagnostic:", diagnosticResult);
      
      // Now try to create the customer
      const response = await fetch(
        'https://nbilomktthuilfrrvokw.supabase.co/functions/v1/create-stripe-customer',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            user: {
              id: user.id,
              email: user.email,
              first_name: user.user_metadata?.first_name || '',
              last_name: user.user_metadata?.last_name || '',
              company_name: user.user_metadata?.company_name || ''
            }
          })
        }
      );

      const result = await response.json();
      
      if (response.ok && result.success) {
        toast({
          title: "Success",
          description: `Stripe customer created with ID: ${result.customer_id}`,
        });
        return result.customer_id;
      } else {
        toast({
          title: "Error",
          description: result.error || result.message || "Failed to create Stripe customer",
          variant: "destructive"
        });
        return null;
      }
    } catch (error) {
      console.error("Error creating Stripe customer:", error);
      toast({
        title: "Error",
        description: "An unexpected error occurred",
        variant: "destructive"
      });
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  const runDiagnostics = async () => {
    try {
      const diagnosticResponse = await fetch(
        'https://nbilomktthuilfrrvokw.supabase.co/functions/v1/create-stripe-customer/diagnostic'
      );
      
      const diagnosticResult = await diagnosticResponse.json();
      console.log("Stripe customer function diagnostic:", diagnosticResult);
      
      toast({
        title: "Diagnostics complete",
        description: "Check console for details",
      });
      
      return diagnosticResult;
    } catch (error) {
      console.error("Error running diagnostics:", error);
      toast({
        title: "Diagnostics failed",
        description: "Could not reach the diagnostic endpoint",
        variant: "destructive"
      });
      return null;
    }
  };

  return {
    createStripeCustomer,
    runDiagnostics,
    isLoading
  };
}
