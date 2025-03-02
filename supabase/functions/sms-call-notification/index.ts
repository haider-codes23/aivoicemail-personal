
// Follow Deno's module system for imports
import { corsHeaders } from './utils/cors.ts';
import { createSupabaseClient } from './utils/supabaseClient.ts';
import { processCall } from './handlers/callProcessor.ts';
import { getUserSettings } from './services/userSettingsService.ts';
import { formatSmsMessage, getTwilioCredentials, sendTwilioSms } from './services/twilioService.ts';

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  // Enforce CORS
  const headers = new Headers(corsHeaders);
  headers.set('Content-Type', 'application/json');

  try {
    // Only accept POST requests
    if (req.method !== 'POST') {
      throw new Error(`Method ${req.method} not allowed`);
    }

    console.log('Received SMS notification request');
    
    const supabase = createSupabaseClient();
    const requestData = await req.json();
    
    console.log('Request data:', JSON.stringify(requestData, null, 2));
    
    // Process the call record
    const callRecord = await processCall(supabase, requestData);
    
    if (!callRecord) {
      throw new Error('Failed to process call record');
    }
    
    // Check if we should send SMS notification
    const userSettings = await getUserSettings(supabase, callRecord.user_id);
    
    if (!userSettings || !userSettings.enable_sms_notifications || !userSettings.sms_notification_phone_number) {
      console.log('SMS notifications not enabled or no phone number configured');
      return new Response(JSON.stringify({ 
        success: true, 
        message: 'Call processed but SMS notification skipped' 
      }), { headers });
    }
    
    // Send SMS notification
    const messageBody = formatSmsMessage(callRecord);
    const credentials = getTwilioCredentials();
    
    // Get the Cheslin number to use as sender
    const fromNumber = userSettings.cheslin_phone_number || '+18339243754'; // Default Cheslin number
    const toNumber = userSettings.sms_notification_phone_number;
    
    await sendTwilioSms(fromNumber, toNumber, messageBody, credentials);

    return new Response(JSON.stringify({ 
      success: true, 
      message: 'Call processed and SMS notification sent' 
    }), { headers });
  } catch (error) {
    console.error('Error in SMS notification service:', error);
    
    return new Response(JSON.stringify({ 
      success: false, 
      error: error.message || 'Unknown error occurred' 
    }), { status: 500, headers });
  }
});
