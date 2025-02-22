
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
  const [userSettings, setUserSettings] = useState<UserSettings | null>(null);

  useEffect(() => {
    if (user) {
      loadUserSettings();
    }
  }, [user]);

  const loadUserSettings = async () => {
    const { data, error } = await supabase
      .from('user_settings')
      .select('cheslin_phone_number, pathway_id')
      .eq('user_id', user?.id)
      .single();

    if (error) {
      console.error('Error loading user settings:', error);
      return;
    }

    setUserSettings(data as UserSettings);
    setIsPaused(data.pathway_id === null);
  };

  const handleToggleAI = async () => {
    if (!userSettings?.cheslin_phone_number) {
      toast.error("No phone number configured");
      return;
    }

    try {
      const { data: secrets, error: secretError } = await supabase
        .from('secrets')
        .select('value')
        .eq('name', 'BLAND_AI_API_KEY')
        .single();

      if (secretError || !secrets) {
        throw new Error('Could not retrieve API key');
      }

      const apiKey = secrets.value;
      const newPathwayId = !isPaused ? null : (userSettings.pathway_id || DEFAULT_PATHWAY_ID);

      const response = await fetch(`https://api.bland.ai/v1/inbound/${userSettings.cheslin_phone_number}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'authorization': apiKey
        },
        body: JSON.stringify({
          pathway_id: newPathwayId
        })
      });

      if (!response.ok) {
        throw new Error('Failed to update AI status');
      }

      const { error: updateError } = await supabase
        .from('user_settings')
        .update({ pathway_id: newPathwayId })
        .eq('user_id', user?.id);

      if (updateError) {
        throw new Error('Failed to update user settings');
      }

      setIsPaused(!isPaused);
      toast.success(isPaused ? "AI Assistant enabled" : "AI Assistant paused");
    } catch (error) {
      console.error('Error:', error);
      toast.error("Failed to update AI status");
    }
  };

  return { isPaused, handleToggleAI };
}
