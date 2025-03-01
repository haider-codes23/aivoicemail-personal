
export interface DatabaseCall {
  id: string;
  call_id: string;
  from_number: string;
  call_length: number;
  created_at: string;
  transcript: string;
  summary: string;
  reservation_success: boolean;
  cheslin_phone_number: string;
  user_id: string | null;
  variables: Record<string, any> | null;
  metadata: Record<string, any> | null;
  updated_at: string;
}

export interface MockCall {
  id: string;
  from_number: string;
  call_length: number;
  created_at: string;
  transcript: string;
  summary: string;
  reservation_success: boolean;
}

export type TimeRange = 'day' | 'month' | 'year';

export interface CallUsageStats {
  totalMinutes: number;
  totalSeconds: number;
  formattedUsage: string;
  creditsRemaining?: number;
}

// New interface for SMS notifications
export interface SmsNotificationSettings {
  enabled: boolean;
  phoneNumber: string | null;
}
