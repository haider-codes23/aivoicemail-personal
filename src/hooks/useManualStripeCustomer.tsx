
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { useUserSettings } from "@/hooks/useUserSettings";

export function useManualStripeCustomer() {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const { session, user } = useAuth();
  const { refetchSettings } = useUserSettings();

  const createCustomerManually = async () => {
    if (!user) {
      toast({
        title: "Authentication Error",
        description: "You need to be logged in to create a Stripe customer",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    
    try {
      // First try the diagnostic endpoint to check if the function is running
      const diagResponse = await fetch(
        "https://nbilomktthuilfrrvokw.supabase.co/functions/v1/create-stripe-customer/diagnostic",
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
        }
      );
      
      if (!diagResponse.ok) {
        console.error("Diagnostic endpoint error:", await diagResponse.text());
        toast({
          title: "Service Unavailable",
          description: "Could not connect to the customer creation service",
          variant: "destructive",
        });
        return;
      }
      
      const diagData = await diagResponse.json();
      console.log("Diagnostic info:", diagData);
      
      // Now try to create a test customer
      const response = await fetch(
        "https://nbilomktthuilfrrvokw.supabase.co/functions/v1/create-stripe-customer/test-customer",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": session ? `Bearer ${session.access_token}` : "",
          },
          body: JSON.stringify({
            user: {
              id: user.id,
              email: user.email,
            }
          }),
        }
      );
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error("Error creating Stripe customer:", errorText);
        toast({
          title: "Customer Creation Failed",
          description: "There was an error creating your Stripe customer. Please try again.",
          variant: "destructive",
        });
        return;
      }
      
      const data = await response.json();
      console.log("Customer creation response:", data);
      
      toast({
        title: "Success",
        description: "Your Stripe customer was created successfully!",
      });
      
      // Refresh settings to update the UI
      await refetchSettings();
      
      return data.customer_id;
    } catch (error) {
      console.error("Error in manual Stripe customer creation:", error);
      toast({
        title: "Unexpected Error",
        description: "There was an unexpected error. Please try again later.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  const checkHttpFormat = async () => {
    try {
      const response = await fetch(
        "https://nbilomktthuilfrrvokw.supabase.co/functions/v1/create-stripe-customer/http-format",
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
        }
      );
      
      if (!response.ok) {
        console.error("HTTP format check error:", await response.text());
        return null;
      }
      
      const data = await response.json();
      console.log("HTTP format info:", data);
      return data;
    } catch (error) {
      console.error("Error checking HTTP format:", error);
      return null;
    }
  };

  return {
    createCustomerManually,
    checkHttpFormat,
    isLoading,
  };
}
