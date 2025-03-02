
import { initSupabaseClient } from '../utils/supabaseClient.ts';
import { UserSettings } from '../types/index.ts';

// Fetch user settings for a given Cheslin phone number
export async function getUserSettings(cheslinPhoneNumber: string): Promise<UserSettings> {
  console.log('Fetching user settings for Cheslin phone number:', cheslinPhoneNumber);
  
  const supabase = initSupabaseClient();
  const { data, error } = await supabase
    .from('user_settings')
    .select('user_id, sms_notification_phone_number, enable_sms_notifications')
    .eq('cheslin_phone_number', cheslinPhoneNumber)
    .single();
  
  if (error) {
    console.error('Error fetching user settings:', error);
    throw new Error(`User settings not found: ${error.message}`);
  }
  
  console.log('User settings retrieved:', data);
  return data as UserSettings;
}

// Check if SMS notifications are enabled for the user
export function areSmsNotificationsEnabled(userSettings: UserSettings): boolean {
  if (!userSettings?.enable_sms_notifications) {
    console.log('SMS notifications are disabled for user');
    return false;
  }
  
  if (!userSettings?.sms_notification_phone_number) {
    console.log('No notification phone number provided for user');
    return false;
  }
  
  return true;
}
