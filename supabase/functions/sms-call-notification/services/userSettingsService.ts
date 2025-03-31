
import { SupabaseClient } from 'https://esm.sh/@supabase/supabase-js@2.7.1';
import { UserSettings } from '../types/index.ts';

// Fetch user settings for a given user ID
export async function getUserSettings(
  supabase: SupabaseClient,
  userId: string
): Promise<UserSettings | null> {
  console.log('Fetching user settings for user ID:', userId);
  
  if (!userId) {
    console.error('No user ID provided');
    return null;
  }
  
  try {
    const { data, error } = await supabase
      .from('user_settings')
      .select('user_id, cheslin_phone_number, sms_notification_phone_number, enable_sms_notifications')
      .eq('user_id', userId)
      .single();
    
    if (error) {
      console.error('Error fetching user settings:', error.message);
      return null;
    }
    
    if (!data) {
      console.log('No user settings found for user ID:', userId);
      return null;
    }
    
    console.log('User settings retrieved:', data);
    return data as UserSettings;
  } catch (error) {
    console.error('Exception in getUserSettings:', error);
    return null;
  }
}
