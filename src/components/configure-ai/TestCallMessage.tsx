
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Phone, ArrowRight, PhoneCall, Loader2, AlertCircle } from "lucide-react";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { useUserSettings } from "@/hooks/useUserSettings";

const TestCallMessage: React.FC = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();
  const { userSettings } = useUserSettings();
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [configData, setConfigData] = useState<any>(null);

  // Fetch latest configuration data when component mounts
  useEffect(() => {
    const fetchLatestConfig = async () => {
      if (!user) return;
      
      try {
        const { data, error } = await supabase
          .from('free_configurations')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle();
          
        if (error) {
          console.error("Error fetching configuration:", error);
          return;
        }
        
        setConfigData(data);
        console.log("Latest configuration data:", data);
      } catch (err) {
        console.error("Error in fetchLatestConfig:", err);
      }
    };
    
    fetchLatestConfig();
  }, [user]);
  
  const handleTestCall = async () => {
    setIsLoading(true);
    setErrorMessage(null);
    
    try {
      // Fetch the user's phone number from the database
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast({
          title: "Not logged in",
          description: "Please log in to make a test call",
          variant: "destructive"
        });
        setIsLoading(false);
        return;
      }

      // Get the user settings - this is where the user's phone number is stored
      const { data: userSettings, error: settingsError } = await supabase
        .from('user_settings')
        .select('sms_notification_phone_number, user_id')
        .eq('user_id', user.id)
        .maybeSingle();
      
      if (settingsError) {
        console.error("Error fetching user settings:", settingsError);
        toast({
          title: "Failed to fetch user settings",
          description: settingsError.message,
          variant: "destructive"
        });
        setIsLoading(false);
        setErrorMessage("Failed to fetch your phone number. Please add it in account settings.");
        return;
      }

      const phoneNumber = userSettings?.sms_notification_phone_number;
      if (!phoneNumber) {
        toast({
          title: "No phone number found",
          description: "Please add your phone number in account settings first",
          variant: "destructive"
        });
        setIsLoading(false);
        setErrorMessage("No phone number found. Please add your phone number in account settings.");
        return;
      }

      console.log("User phone number:", phoneNumber);
      console.log("Configuration data for test call:", configData);

      // If no configuration exists, just make a basic call
      if (!configData) {
        console.log("No configuration found, making basic call");
        const { data, error } = await supabase.functions.invoke('bland-ai-test-call', {
          body: {
            phoneNumber
          }
        });
        
        if (error) {
          console.error("Error making basic test call:", error);
          throw new Error(error.message);
        }
        
        toast({
          title: "Test call dispatched",
          description: "You should receive a call shortly",
          variant: "default"
        });
        setIsLoading(false);
        return;
      }

      // Call the Edge Function with configuration data - handle the case where voice/language aren't in the config
      console.log("Making test call with configuration:", {
        phoneNumber,
        businessName: configData.business_name,
        serviceDescription: configData.service_description,
        canSpeakDifferentLanguage: configData.can_speak_different_language
      });
      
      const { data, error } = await supabase.functions.invoke('bland-ai-test-call', {
        body: {
          phoneNumber,
          businessName: configData.business_name,
          serviceDescription: configData.service_description,
          forwardingPhoneNumber: configData.forwarding_phone_number,
          bookingRequiredInfo: configData.booking_required_info,
          forwardingConditions: configData.forwarding_conditions,
          supportKeyValuePairs: configData.support_key_value_pairs,
          canSpeakDifferentLanguage: configData.can_speak_different_language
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
      
      <div className="flex flex-col sm:flex-row justify-center gap-4 mt-4">
        <Button onClick={handleTestCall} className="bg-green-600 hover:bg-green-700 group" disabled={isLoading}>
          {isLoading ? (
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
      
      {!userSettings?.sms_notification_phone_number && (
        <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-md text-amber-800 flex items-start">
          <AlertCircle className="w-5 h-5 mr-2 mt-0.5 flex-shrink-0" />
          <div className="text-sm text-left">
            <strong>Before you can test:</strong> Add your phone number in 
            <Button 
              variant="link" 
              className="px-1 py-0 text-amber-800 underline" 
              onClick={() => navigate("/account")}
            >
              account settings
            </Button>
            first.
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default TestCallMessage;
