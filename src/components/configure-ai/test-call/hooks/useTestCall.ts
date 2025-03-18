
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";

export const useTestCall = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [isCallingApi, setIsCallingApi] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [configData, setConfigData] = useState<any>(null);
  const [isFetchingConfig, setIsFetchingConfig] = useState(true);
  const [attemptedFetch, setAttemptedFetch] = useState(false);
  
  console.log("useTestCall initialized, user:", user?.id);

  // Fetch latest configuration data when component mounts or user changes
  useEffect(() => {
    const fetchLatestConfig = async () => {
      if (!user) {
        console.log("No user found, skipping config fetch");
        setIsFetchingConfig(false);
        return;
      }
      
      setIsFetchingConfig(true);
      setAttemptedFetch(true);
      
      try {
        console.log("Fetching configuration for user:", user.id);
        const { data, error } = await supabase
          .from('free_configurations')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(1);
          
        if (error) {
          console.error("Error fetching configuration:", error);
          setErrorMessage(`Error fetching configuration: ${error.message}`);
          setIsFetchingConfig(false);
          return;
        }
        
        if (data && data.length > 0) {
          console.log("Latest configuration data found:", data[0]);
          setConfigData(data[0]);
        } else {
          console.log("No configuration found for user:", user.id);
          setConfigData(null);
        }
      } catch (err) {
        console.error("Error in fetchLatestConfig:", err);
        setErrorMessage(`Error fetching configuration: ${err instanceof Error ? err.message : String(err)}`);
      } finally {
        setIsFetchingConfig(false);
      }
    };
    
    fetchLatestConfig();
  }, [user]);
  
  // This function handles the actual test call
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
        setConfigData(data[0]);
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
      
      const { data, error } = await supabase.functions.invoke('bland-ai-test-call', {
        body: {
          phoneNumber,
          businessName: configToUse.business_name,
          serviceDescription: configToUse.service_description,
          forwardingPhoneNumber: configToUse.forwarding_phone_number,
          bookingRequiredInfo: configToUse.booking_required_info,
          forwardingConditions: configToUse.forwarding_conditions,
          supportKeyValuePairs: configToUse.support_key_value_pairs,
          canSpeakDifferentLanguage: configToUse.can_speak_different_language,
          // We don't send voice and language as they're not in the database
          voice: "Sarah", // Default voice
          language: "English" // Default language
        }
      });
      
      if (error) {
        console.error("Error making configured test call:", error);
        throw new Error(error.message);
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
      toast({
        title: "Failed to make test call",
        description: errorMsg,
        variant: "destructive"
      });
      setErrorMessage(`Failed to make test call: ${errorMsg}`);
    } finally {
      setIsLoading(false);
      setIsCallingApi(false);
    }
  };

  return {
    configData,
    errorMessage,
    isLoading,
    isCallingApi,
    isFetchingConfig,
    attemptedFetch,
    handleTestCall
  };
};
