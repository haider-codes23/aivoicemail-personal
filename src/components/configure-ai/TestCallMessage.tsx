
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Phone, ArrowRight, PhoneCall, Loader2, AlertCircle } from "lucide-react";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";

const TestCallMessage: React.FC = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [isCallingApi, setIsCallingApi] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [configData, setConfigData] = useState<any>(null);
  const [isFetchingConfig, setIsFetchingConfig] = useState(true);

  // Fetch latest configuration data when component mounts
  useEffect(() => {
    const fetchLatestConfig = async () => {
      if (!user) {
        setIsFetchingConfig(false);
        return;
      }
      
      try {
        console.log("Fetching configuration for user:", user.id);
        const { data, error } = await supabase
          .from('free_configurations')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle();
          
        if (error) {
          console.error("Error fetching configuration:", error);
          setErrorMessage(`Error fetching configuration: ${error.message}`);
          setIsFetchingConfig(false);
          return;
        }
        
        console.log("Latest configuration data:", data);
        setConfigData(data);
      } catch (err) {
        console.error("Error in fetchLatestConfig:", err);
        setErrorMessage(`Error fetching configuration: ${err instanceof Error ? err.message : String(err)}`);
      } finally {
        setIsFetchingConfig(false);
      }
    };
    
    fetchLatestConfig();
  }, [user]);
  
  const handleTestCall = async () => {
    setIsLoading(true);
    setIsCallingApi(true);
    setErrorMessage(null);
    
    try {
      // Fetch the user's profile and configuration
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast({
          title: "Not logged in",
          description: "Please log in to make a test call",
          variant: "destructive"
        });
        setIsLoading(false);
        setIsCallingApi(false);
        return;
      }

      // If no configuration data, fetch it again
      let configToUse = configData;
      if (!configToUse) {
        console.log("No config data in state, fetching latest...");
        const { data, error } = await supabase
          .from('free_configurations')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle();
          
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
        
        if (!data) {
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
        
        console.log("Fetched configuration data:", data);
        configToUse = data;
        setConfigData(data);
      }

      // Use phone number from free_configurations
      const phoneNumber = configToUse?.phone_number;
      if (!phoneNumber) {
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

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }} 
      animate={{ opacity: 1, y: 0 }} 
      transition={{ duration: 0.5 }} 
      className="mt-8 bg-violet-50 border border-violet-200 rounded-lg p-6 text-center"
    >
      <div className="mx-auto w-12 h-12 bg-violet-100 rounded-full flex items-center justify-center mb-4">
        <Phone className="w-6 h-6 text-violet-600" />
      </div>
      <h2 className="text-xl font-semibold text-violet-800 mb-2">Send a test call from a limited version of your configured AI</h2>
      <p className="text-violet-700 mb-4">This demo uses a lightweight version of Cheslin. Go to your dashboard to configure it with production-ready conversational pathways and add booking management system integration.</p>
      
      {errorMessage && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md text-red-800 flex items-start">
          <AlertCircle className="w-5 h-5 mr-2 mt-0.5 flex-shrink-0" />
          <span className="text-sm">{errorMessage}</span>
        </div>
      )}
      
      {isFetchingConfig ? (
        <div className="flex justify-center items-center p-4">
          <Loader2 className="h-5 w-5 animate-spin text-violet-600 mr-2" />
          <span className="text-violet-600">Loading your configuration...</span>
        </div>
      ) : (
        <>
          <div className="flex flex-col sm:flex-row justify-center gap-4 mt-4">
            <Button 
              onClick={handleTestCall} 
              className="bg-green-600 hover:bg-green-700 group" 
              disabled={isLoading || !configData}
            >
              {isCallingApi ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Dispatching call...
                </>
              ) : (
                <>
                  <PhoneCall className="mr-2 h-4 w-4 group-hover:animate-pulse" />
                  Dispatch a test call to your phone
                </>
              )}
            </Button>
            
            <Button onClick={() => navigate("/dashboard")} className="bg-violet-600 hover:bg-violet-700 group">
              Go to your dashboard to set up the full version
              <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Button>
          </div>
          
          {!configData && (
            <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-md text-amber-800 flex items-start">
              <AlertCircle className="w-5 h-5 mr-2 mt-0.5 flex-shrink-0" />
              <div className="text-sm text-left">
                <strong>No configuration found.</strong> Please complete the form above to configure your AI before testing.
              </div>
            </div>
          )}
          
          {configData && !configData.phone_number && (
            <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-md text-amber-800 flex items-start">
              <AlertCircle className="w-5 h-5 mr-2 mt-0.5 flex-shrink-0" />
              <div className="text-sm text-left">
                <strong>Before you can test:</strong> No phone number found in your configuration. Please go back and add your phone number to the configuration form.
              </div>
            </div>
          )}
        </>
      )}
    </motion.div>
  );
};

export default TestCallMessage;
