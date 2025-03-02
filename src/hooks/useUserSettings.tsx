
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { UserSettings } from "@/types/ai-config";
import { useAuth } from "@/contexts/AuthContext";

export function useUserSettings() {
  const { user } = useAuth();

  const { 
    data: userSettings, 
    refetch: refetchSettings,
    isLoading,
    error
  } = useQuery({
    queryKey: ['userSettings'],
    queryFn: async () => {
      try {
        const { data, error } = await supabase
          .from('user_settings')
          .select(`
            cheslin_phone_number,
            is_paused,
            basic_capabilities_greeting,
            basic_capabilities_prompt,
            simple_ai_prompt,
            booking_service_description,
            booking_required_info,
            booking_opening_hours,
            booking_notification_phone,
            booking_notification_email,
            support_key_value_pairs,
            support_files_paths,
            pathway_id,
            basic_knowledgebase_id,
            knowledgebase_text,
            credits_remaining,
            sms_notification_phone_number,
            enable_sms_notifications
          `)
          .eq('user_id', user?.id)
          .single();

        if (error) throw error;

        const keyValuePairs = data.support_key_value_pairs
          ? Object.entries(data.support_key_value_pairs as Record<string, string>).map(
              ([key, value]) => ({ key, value })
            )
          : null;

        return {
          ...data,
          support_key_value_pairs: keyValuePairs,
          support_files_paths: data.support_files_paths as string[] | null,
          booking_notification_phone: data.booking_notification_phone || "",
          booking_notification_email: data.booking_notification_email || "",
          simple_ai_prompt: data.simple_ai_prompt || "",
          pathway_id: data.pathway_id,
          basic_knowledgebase_id: data.basic_knowledgebase_id,
          knowledgebase_text: data.knowledgebase_text,
          credits_remaining: data.credits_remaining || 0,
          sms_notification_phone_number: data.sms_notification_phone_number || null,
          enable_sms_notifications: data.enable_sms_notifications || false
        } as UserSettings;
      } catch (error) {
        console.error("Error fetching user settings:", error);
        // Return a default empty settings object to prevent UI errors
        return {
          cheslin_phone_number: "",
          is_paused: false,
          basic_capabilities_greeting: "",
          basic_capabilities_prompt: "",
          booking_service_description: "",
          booking_required_info: "",
          booking_opening_hours: "",
          booking_notification_phone: "",
          booking_notification_email: "",
          support_key_value_pairs: null,
          support_files_paths: null,
          simple_ai_prompt: "",
          pathway_id: null,
          basic_knowledgebase_id: null,
          knowledgebase_text: null,
          credits_remaining: 0,
          sms_notification_phone_number: null,
          enable_sms_notifications: false
        } as UserSettings;
      }
    },
    enabled: !!user?.id
  });

  return {
    userSettings,
    refetchSettings,
    isLoading,
    error,
    userId: user?.id // Add the userId to the return object
  };
}
