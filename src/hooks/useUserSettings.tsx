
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
    queryKey: ['userSettings', user?.id],
    queryFn: async () => {
      try {
        console.log('Loading user settings for user:', user?.id);
        
        if (!user?.id) {
          throw new Error('No user ID available');
        }
        
        const { data, error } = await supabase
          .from('user_settings')
          .select(`
            user_id,
            cheslin_phone_number,
            is_paused,
            is_advanced_ai,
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
            normal_voicemail_id,
            basic_knowledgebase_id,
            knowledgebase_text,
            credits_remaining,
            sms_notification_phone_number,
            enable_sms_notifications,
            notification_email,
            enable_email_notifications,
            stripe_customer_id,
            stripe_subscription_id,
            subscription_status,
            voicemail_greeting
          `)
          .eq('user_id', user.id)
          .single();

        if (error) {
          console.error('Error fetching user settings:', error);
          throw error;
        }

        console.log('Loaded user settings:', data);
        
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
          normal_voicemail_id: data.normal_voicemail_id,
          basic_knowledgebase_id: data.basic_knowledgebase_id,
          knowledgebase_text: data.knowledgebase_text,
          credits_remaining: data.credits_remaining || 0,
          sms_notification_phone_number: data.sms_notification_phone_number || null,
          notification_email: data.notification_email || null,
          enable_sms_notifications: data.enable_sms_notifications || false,
          enable_email_notifications: data.enable_email_notifications || false,
          is_advanced_ai: data.is_advanced_ai || false,
          stripe_customer_id: data.stripe_customer_id || null,
          stripe_subscription_id: data.stripe_subscription_id || null,
          subscription_status: data.subscription_status || null,
          voicemail_greeting: data.voicemail_greeting || null
        } as UserSettings;
      } catch (error) {
        console.error("Error fetching user settings:", error);
        // Return a default empty settings object to prevent UI errors
        return {
          user_id: user?.id || null,
          cheslin_phone_number: "",
          is_paused: false,
          is_advanced_ai: false,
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
          normal_voicemail_id: null,
          basic_knowledgebase_id: null,
          knowledgebase_text: null,
          credits_remaining: 0,
          sms_notification_phone_number: null,
          notification_email: null,
          enable_sms_notifications: false,
          enable_email_notifications: false,
          stripe_customer_id: null,
          stripe_subscription_id: null,
          subscription_status: null,
          voicemail_greeting: null
        } as UserSettings;
      }
    },
    enabled: !!user?.id,
    staleTime: 30000, // Reduce refetches on quick page navigations
    refetchOnMount: true // Always refetch when component mounts
  });

  return {
    userSettings,
    refetchSettings,
    isLoading,
    error,
    userId: user?.id // Add the userId to the return object
  };
}
