
import { CallRecord, NotificationResult } from '../types/index.ts';
import { getUserSettings, areSmsNotificationsEnabled } from '../services/userSettingsService.ts';
import { formatSmsMessage, getTwilioCredentials, sendTwilioSms } from '../services/twilioService.ts';

// Process a new call record and send notification if enabled
export async function processCallRecord(record: CallRecord): Promise<NotificationResult> {
  console.log('Processing call record:', JSON.stringify(record));
  
  try {
    // Get user settings for the Cheslin phone number
    const userSettings = await getUserSettings(record.cheslin_phone_number);
    
    // Check if SMS notifications are enabled
    if (!areSmsNotificationsEnabled(userSettings)) {
      return { 
        success: false, 
        message: 'SMS notifications disabled or no phone number configured' 
      };
    }
    
    // Get Twilio credentials
    const twilioCredentials = getTwilioCredentials();
    
    // Format message and prepare to send
    const messageBody = formatSmsMessage(record);
    const fromPhoneNumber = record.cheslin_phone_number;
    const toPhoneNumber = userSettings.sms_notification_phone_number as string;
    
    // Send the SMS via Twilio
    const twilioResponse = await sendTwilioSms(
      fromPhoneNumber, 
      toPhoneNumber, 
      messageBody, 
      twilioCredentials
    );
    
    return { 
      success: true, 
      message: 'SMS notification sent', 
      messageSid: twilioResponse.sid 
    };
  } catch (error) {
    console.error('Error processing call record:', error);
    return {
      success: false,
      message: 'Failed to send SMS notification',
      error: error instanceof Error ? error.message : String(error)
    };
  }
}
