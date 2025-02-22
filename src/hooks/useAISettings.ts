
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
    if (!user) return;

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

    if (data) {
      setUserSettings(data);
      setIsPaused(data.pathway_id === null);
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

    try {
      const { data: secrets, error: secretError } = await supabase
        .from('secrets')
        .select('value')
        .eq('name', 'BLAND_AI_API_KEY')
        .single();

      if (secretError || !secrets?.value) {
        console.error('Error fetching API key:', secretError);
        toast.error("Could not retrieve API key");
        return;
      }

      const apiKey = secrets.value;
      const newPathwayId = !isPaused ? null : (userSettings.pathway_id || DEFAULT_PATHWAY_ID);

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

      // Then update Bland AI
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

      setIsPaused(!isPaused);
      toast.success(isPaused ? "AI Assistant enabled" : "AI Assistant paused");
    } catch (error) {
      console.error('Error:', error);
      toast.error("Failed to update AI status");
      // Reload settings to ensure UI reflects actual state
      await loadUserSettings();
    }
  };

  return { isPaused, handleToggleAI };
}
