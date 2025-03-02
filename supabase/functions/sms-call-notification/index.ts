
// Follow Deno's module system for imports
import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
import { corsHeaders } from './utils/cors.ts';

// Direct implementation for sending Twilio SMS
async function sendTwilioSms(fromNumber, toNumber, body) {
  const accountSid = Deno.env.get('TWILIO_ACCOUNT_SID');
  const authToken = Deno.env.get('TWILIO_AUTH_TOKEN');
  
  if (!accountSid || !authToken) {
    throw new Error('Twilio credentials not found in environment variables');
  }
  
  const auth = btoa(`${accountSid}:${authToken}`);
  
  try {
    console.log(`Sending SMS to ${toNumber} from ${fromNumber}`);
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
    
    const responseText = await response.text();
    console.log('Twilio API response:', responseText);
    
    if (!response.ok) {
      throw new Error(`Twilio API error: ${responseText}`);
    }
    
    return { success: true, message: 'SMS sent successfully' };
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

// Get Supabase URL and anon key from environment variables
function getSupabaseClient() {
  const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
  const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY') || '';
  const supabaseServiceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
  
  if (!supabaseUrl || !supabaseServiceRoleKey) {
    throw new Error('Supabase URL or service role key not available');
  }
  
  return { supabaseUrl, supabaseServiceRoleKey };
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { record, user_id, notification_phone } = await req.json();
    
    console.log('Processing notification request:', { 
      callId: record.id,
      userId: user_id,
      phone: notification_phone 
    });
    
    if (!notification_phone) {
      throw new Error('No notification phone number provided');
    }
    
    // Format the message based on the call details
    const message = formatSmsMessage(record);
    
    // Use Twilio to send the SMS from the Cheslin number to the user's notification number
    // In a production environment, you would use the Cheslin number as the fromNumber
    const fromNumber = '+18339661332'; // Default Twilio number for testing
    const toNumber = notification_phone;
    
    console.log(`Sending SMS notification: from=${fromNumber}, to=${toNumber}`);
    const result = await sendTwilioSms(fromNumber, toNumber, message);
    
    return new Response(
      JSON.stringify({ success: true, message: 'SMS notification sent successfully' }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );
  } catch (error) {
    console.error('Error in SMS notification function:', error);
    
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message || 'Unknown error in SMS notification' 
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      }
    );
  }
});
