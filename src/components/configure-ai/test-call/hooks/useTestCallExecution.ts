
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

type ConfigData = {
  phone_number: string;
  business_name: string;
  service_description: string;
  forwarding_phone_number?: string;
  booking_required_info?: string;
  forwarding_conditions?: string;
  support_key_value_pairs?: any;
  can_speak_different_language?: boolean;
};

export const useTestCallExecution = (
  configData: ConfigData | null,
  setErrorMessage: (error: string | null) => void
) => {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [isCallingApi, setIsCallingApi] = useState(false);
  
  const handleTestCall = async () => {
    setIsLoading(true);
    setIsCallingApi(true);
    setErrorMessage(null);
    
    try {
      console.log("Starting test call process");
      
      // Fetch the user's profile and configuration
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        console.log("Not logged in, cannot make test call");
        toast({
          title: "Not logged in",
          description: "Please log in to make a test call",
          variant: "destructive"
        });
        setIsLoading(false);
        setIsCallingApi(false);
        return;
      }
      
      console.log("Authenticated user found:", user.id);

      // If no configuration data, fetch it again
      let configToUse = configData;
      if (!configToUse) {
        console.log("No config data in state, fetching latest...");
        const { data, error } = await supabase
          .from('free_configurations')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(1);
          
        if (error) {
          console.error("Error fetching configuration:", error);
          toast({
            title: "Failed to fetch configuration",
            description: error.message,
            variant: "destructive"
          });
          setIsLoading(false);
          setIsCallingApi(false);
          return;
        }
        
        if (!data || data.length === 0) {
          console.error("No configuration found in database");
          toast({
            title: "No configuration found",
            description: "Please configure your AI first",
            variant: "destructive"
          });
          setIsLoading(false);
          setIsCallingApi(false);
          setErrorMessage("No configuration found. Please configure your AI first.");
          return;
        }
        
        console.log("Fetched configuration data:", data[0]);
        configToUse = data[0];
      } else {
        console.log("Using already loaded configuration:", configToUse);
      }

      // Use phone number from free_configurations
      const phoneNumber = configToUse?.phone_number;
      if (!phoneNumber) {
        console.log("No phone number found in config data");
        toast({
          title: "No phone number found",
          description: "Please add your phone number when configuring the AI",
          variant: "destructive"
        });
        setIsLoading(false);
        setIsCallingApi(false);
        setErrorMessage("No phone number found. Please add your phone number when configuring the AI.");
        return;
      }

      console.log("Using phone number from configuration:", phoneNumber);
      console.log("Configuration data for test call:", configToUse);

      // Call the Edge Function with configuration data
      console.log("Making test call with configuration:", {
        phoneNumber,
        businessName: configToUse.business_name,
        serviceDescription: configToUse.service_description,
        canSpeakDifferentLanguage: configToUse.can_speak_different_language
      });
      
      const { data, error: invokeError } = await supabase.functions.invoke('bland-ai-test-call', {
        body: {
          phoneNumber,
          businessName: configToUse.business_name,
          serviceDescription: configToUse.service_description,
          forwardingPhoneNumber: configToUse.forwarding_phone_number,
          bookingRequiredInfo: configToUse.booking_required_info,
          forwardingConditions: configToUse.forwarding_conditions,
          supportKeyValuePairs: configToUse.support_key_value_pairs,
          canSpeakDifferentLanguage: configToUse.can_speak_different_language,
          // Default voice and language 
          voice: "Sarah",
          language: "English"
        }
      });
      
      if (invokeError) {
        console.error("Error invoking edge function:", invokeError);
        throw new Error(`Edge function error: ${invokeError.message}`);
      }
      
      if (!data || data.error) {
        console.error("Error from bland-ai-test-call edge function:", data?.error);
        throw new Error(data?.error || "Unknown error from edge function");
      }
      
      console.log("Test call response:", data);
      
      toast({
        title: "Test call dispatched",
        description: "You should receive a call shortly with your configured AI settings",
        variant: "default"
      });
    } catch (error) {
      console.error("Error making test call:", error);
      const errorMsg = error instanceof Error ? error.message : "An unexpected error occurred";
      
      // Show more user-friendly error message
      let userErrorMsg = errorMsg;
      if (errorMsg.includes("BLAND_AI_API_KEY is not set")) {
        userErrorMsg = "Server configuration issue. Please contact support.";
      } else if (errorMsg.includes("Edge Function")) {
        userErrorMsg = "Service temporarily unavailable. Please try again later.";
      } else if (errorMsg.includes("Bland AI API error")) {
        userErrorMsg = "Error connecting to phone service. Please try again later.";
      } else if (errorMsg.includes("Failed to connect")) {
        userErrorMsg = "Network issue connecting to phone service. Please try again later.";
      }
      
      toast({
        title: "Failed to make test call",
        description: userErrorMsg,
        variant: "destructive"
      });
      setErrorMessage(`Failed to make test call: ${userErrorMsg}`);
    } finally {
      setIsLoading(false);
      setIsCallingApi(false);
    }
  };

  return {
    isLoading,
    isCallingApi,
    handleTestCall
  };
};
