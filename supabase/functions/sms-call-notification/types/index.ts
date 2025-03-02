
// Type definitions for improved code clarity
export interface CallRecord {
  id: string;
  call_id: string;
  from_number: string;
  cheslin_phone_number: string;
  summary: string;
  transcript: string;
  [key: string]: any;
}

export interface UserSettings {
  user_id: string;
  sms_notification_phone_number: string | null;
  enable_sms_notifications: boolean | null;
  [key: string]: any;
}

export interface TwilioResponse {
  sid?: string;
  error_code?: string;
  error_message?: string;
  status?: string;
  [key: string]: any;
}

export interface NotificationResult {
  success: boolean;
  message: string;
  messageSid?: string;
  error?: string;
}
