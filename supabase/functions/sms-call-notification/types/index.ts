
// Call record type for the processed call data
export interface CallRecord {
  id: string;
  call_id: string;
  call_length?: number;
  cheslin_phone_number: string;
  created_at: string;
  from_number: string;
  metadata?: any;
  reservation_success?: boolean;
  summary?: string;
  transcript?: string;
  updated_at?: string;
  user_id?: string;
  variables?: any;
}

// Twilio response type
export interface TwilioResponse {
  sid: string;
  date_created: string;
  date_updated: string;
  date_sent: string | null;
  account_sid: string;
  to: string;
  from: string;
  messaging_service_sid: string | null;
  body: string;
  status: string;
  num_segments: string;
  num_media: string;
  direction: string;
  api_version: string;
  price: string | null;
  price_unit: string | null;
  error_code: string | null;
  error_message: string | null;
  uri: string;
  subresource_uris: {
    media: string;
    feedback: string;
  };
}

// User settings type
export interface UserSettings {
  user_id: string;
  cheslin_phone_number?: string;
  sms_notification_phone_number?: string;
  enable_sms_notifications?: boolean;
}
