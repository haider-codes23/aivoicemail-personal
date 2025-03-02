
// Follow Deno's module system for imports
import { corsHeaders } from './utils/cors.ts';
import { createSupabaseClient } from './utils/supabaseClient.ts';

// Define the Twilio SMS service directly here
async function sendTwilioSms(fromNumber, toNumber, body) {
  const accountSid = Deno.env.get('TWILIO_ACCOUNT_SID');
  const authToken = Deno.env.get('TWILIO_AUTH_TOKEN');
  
  if (!accountSid || !authToken) {
    throw new Error('Twilio credentials not found in environment variables');
  }
  
  const auth = btoa(`${accountSid}:${authToken}`);
  
  try {
    const response = await fetch(
      `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Basic ${auth}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          From: fromNumber,
          To: toNumber,
          Body: body,
        }).toString(),
      }
    );
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(`Twilio API error: ${errorData.message || 'Unknown error'}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error('Error sending SMS via Twilio:', error);
    throw error;
  }
}

// Format the SMS message
function formatSmsMessage(callRecord) {
  const caller = callRecord.from_number || 'Unknown';
  const duration = callRecord.call_length ? `${callRecord.call_length} minutes` : 'Unknown duration';
  const isBooking = callRecord.reservation_success ? 'Yes' : 'No';
  
  let message = `New call from ${caller}\n`;
  message += `Duration: ${duration}\n`;
  message += `Booking Made: ${isBooking}\n\n`;
  
  if (callRecord.summary) {
    message += `Summary: ${callRecord.summary.substring(0, 200)}${callRecord.summary.length > 200 ? '...' : ''}`;
  }
  
  return message;
}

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
    
    // Extract call details from the request
    const callRecord = requestData.record;
    const userId = requestData.user_id;
    const toPhoneNumber = requestData.notification_phone;
    
    if (!callRecord) {
      throw new Error('No call record provided in request');
    }
    
    if (!userId) {
      throw new Error('No user ID provided in request');
    }
    
    if (!toPhoneNumber) {
      throw new Error('No notification phone number provided in request');
    }
    
    // Get user settings to find the from number (Cheslin number)
    const { data: userSettings, error: settingsError } = await supabase
      .from('user_settings')
      .select('cheslin_phone_number')
      .eq('user_id', userId)
      .single();
      
    if (settingsError) {
      console.error('Error fetching user settings:', settingsError);
      throw new Error(`Error fetching user settings: ${settingsError.message}`);
    }
    
    // Format the SMS message
    const messageBody = formatSmsMessage(callRecord);
    
    // Get the Cheslin number to use as sender
    const fromNumber = userSettings?.cheslin_phone_number || callRecord.cheslin_phone_number;
    
    if (!fromNumber) {
      throw new Error('No valid Cheslin phone number found to send SMS from');
    }
    
    console.log(`Sending SMS from ${fromNumber} to ${toPhoneNumber}`);
    
    // Send the SMS
    const twilioResponse = await sendTwilioSms(fromNumber, toPhoneNumber, messageBody);
    console.log('Twilio SMS response:', twilioResponse);

    return new Response(JSON.stringify({ 
      success: true, 
      message: 'SMS notification sent successfully',
      sid: twilioResponse.sid
    }), { headers });
    
  } catch (error) {
    console.error('Error in SMS notification service:', error);
    
    return new Response(JSON.stringify({ 
      success: false, 
      error: error.message || 'Unknown error occurred' 
    }), { status: 500, headers });
  }
});
