
import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export interface UserSettings {
  cheslin_phone_number: string | null;
  pathway_id: string | null;
}

const DEFAULT_PATHWAY_ID = "c066af12-e958-4d9d-b12b-449e421577fe";

export function useAISettings() {
  const { user } = useAuth();
  const [isPaused, setIsPaused] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [userSettings, setUserSettings] = useState<UserSettings | null>(null);

  useEffect(() => {
    if (user) {
      loadUserSettings();
    }
  }, [user]);

  const loadUserSettings = async () => {
    if (!user) {
      setIsLoading(false);
      return;
    }

    try {
      console.log('Loading user settings for user:', user.id);
      const { data, error } = await supabase
        .from('user_settings')
        .select('cheslin_phone_number, pathway_id')
        .eq('user_id', user.id)
        .single();

      if (error) {
        console.error('Error loading user settings:', error);
        toast.error("Failed to load settings");
        return;
      }

      console.log('Loaded user settings:', data);
      if (data) {
        setUserSettings(data);
        // The AI is paused when pathway_id is DEFAULT_PATHWAY_ID
        setIsPaused(data.pathway_id === DEFAULT_PATHWAY_ID);
      }
    } catch (error) {
      console.error('Unexpected error loading settings:', error);
      toast.error("Failed to load settings");
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleAI = async () => {
    if (!user) {
      toast.error("Please log in first");
      return;
    }

    if (!userSettings?.cheslin_phone_number) {
      toast.error("No phone number configured");
      return;
    }

    console.log('Starting toggle operation. Current state:', { isPaused, userSettings });

    try {
      // If currently paused (pathway_id is DEFAULT_PATHWAY_ID), we want to unpause by setting to null
      // If currently not paused (pathway_id is null), we want to pause by setting to DEFAULT_PATHWAY_ID
      const newPathwayId = isPaused ? null : DEFAULT_PATHWAY_ID;
      console.log('Updating pathway_id to:', newPathwayId);

      // First update Supabase
      const { error: updateError } = await supabase
        .from('user_settings')
        .update({ pathway_id: newPathwayId })
        .eq('user_id', user.id);

      if (updateError) {
        console.error('Error updating settings:', updateError);
        toast.error("Failed to update settings");
        return;
      }

      // Then update Bland AI through edge function
      const { error } = await supabase.functions.invoke('bland-ai-toggle', {
        body: {
          phoneNumber: userSettings.cheslin_phone_number,
          pathwayId: newPathwayId
        }
      });

      if (error) {
        console.error('Error calling bland-ai-toggle:', error);
        throw error;
      }

      setIsPaused(!isPaused);
      toast.success(isPaused ? "AI Assistant enabled" : "AI Assistant paused");
    } catch (error) {
      console.error('Error:', error);
      toast.error("Failed to update AI status");
      // Reload settings to ensure UI reflects actual state
      await loadUserSettings();
    }
  };

  return { isPaused, handleToggleAI, isLoading };
}
