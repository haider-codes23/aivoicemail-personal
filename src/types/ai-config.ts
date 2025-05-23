
export interface KeyValuePair {
  key: string;
  value: string;
}

export interface UserSettings {
  cheslin_phone_number: string;
  is_paused: boolean;
  is_advanced_ai: boolean;
  basic_capabilities_greeting: string;
  basic_capabilities_prompt: string;
  booking_service_description: string;
  booking_required_info: string;
  booking_opening_hours: string;
  booking_notification_phone: string;
  booking_notification_email: string;
  support_key_value_pairs: KeyValuePair[] | null;
  support_files_paths: string[] | null;
  simple_ai_prompt: string;
  pathway_id: string | null;
  basic_knowledgebase_id: string | null;
  knowledgebase_text: string | null;
  credits_remaining: number;
  sms_notification_phone_number: string | null;
  enable_sms_notifications: boolean;
  notification_email: string | null;
  enable_email_notifications: boolean;
  user_id: string | null;
  stripe_customer_id?: string | null;
  stripe_subscription_id?: string | null;
  subscription_status?: string | null;
  voicemail_greeting?: string | null;
  key_value_pairs?: KeyValuePair[] | null; // Adding this for backward compatibility
  files_paths?: string[] | null; // Adding this for backward compatibility
}
