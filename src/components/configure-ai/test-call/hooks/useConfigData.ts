
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export const useConfigData = () => {
  const { user } = useAuth();
  const [configData, setConfigData] = useState<any>(null);
  const [isFetchingConfig, setIsFetchingConfig] = useState(true);
  const [attemptedFetch, setAttemptedFetch] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  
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

  return {
    configData,
    setConfigData,
    isFetchingConfig,
    attemptedFetch,
    errorMessage,
    setErrorMessage
  };
};
