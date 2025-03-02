
// Follow Deno's module system for imports
import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
import { Twilio } from "npm:twilio@4.20.0";

// CORS headers for cross-origin requests
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Send SMS using Twilio
async function sendTwilioSms(fromNumber, toNumber, body) {
  const accountSid = Deno.env.get('TWILIO_ACCOUNT_SID');
  const authToken = Deno.env.get('TWILIO_AUTH_TOKEN');
  
  if (!accountSid || !authToken) {
    throw new Error('Twilio credentials not found in environment variables');
  }
  
  try {
    console.log(`Sending SMS to ${toNumber} from ${fromNumber}`);
    const client = new Twilio(accountSid, authToken);
    
    const message = await client.messages.create({
      body: body,
      from: fromNumber,
      to: toNumber
    });
    
    console.log('Twilio message SID:', message.sid);
    return { success: true, messageSid: message.sid };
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
      phone: notification_phone,
      cheslinPhone: record.cheslin_phone_number
    });
    
    if (!notification_phone) {
      throw new Error('No notification phone number provided');
    }
    
    // Format the message based on the call details
    const message = formatSmsMessage(record);
    
    // Use the Cheslin phone number from the call record as the sender
    const fromNumber = record.cheslin_phone_number;
    const toNumber = notification_phone;
    
    console.log(`Sending SMS notification: from=${fromNumber}, to=${toNumber}`);
    await sendTwilioSms(fromNumber, toNumber, message);
    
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
