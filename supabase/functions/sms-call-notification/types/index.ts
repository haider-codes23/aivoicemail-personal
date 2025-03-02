
// Call record type
export interface CallRecord {
  id: string;
  user_id: string;
  call_id: string;
  from_number: string;
  call_length: number;
  created_at: string;
  transcript: string;
  summary: string;
  reservation_success: boolean;
  cheslin_phone_number: string;
  variables: Record<string, any> | null;
  metadata: Record<string, any> | null;
}

// User settings type
export interface UserSettings {
  user_id: string;
  cheslin_phone_number: string | null;
  sms_notification_phone_number: string | null;
  enable_sms_notifications: boolean;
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
  subresource_uris: Record<string, string>;
}
