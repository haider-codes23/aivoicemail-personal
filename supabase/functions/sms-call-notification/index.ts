
// Follow Deno's module system for imports
import { serve } from "https://deno.land/std@0.177.0/http/server.ts";

// CORS headers for cross-origin requests
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Send SMS using Twilio REST API directly
async function sendTwilioSms(fromNumber, toNumber, body) {
  const accountSid = Deno.env.get('TWILIO_ACCOUNT_SID');
  const authToken = Deno.env.get('TWILIO_AUTH_TOKEN');
  
  if (!accountSid || !authToken) {
    console.error('Twilio credentials missing:', { 
      accountSid: !!accountSid, 
      authToken: !!authToken 
    });
    throw new Error('Twilio credentials not found in environment variables');
  }
  
  try {
    console.log(`Sending SMS to ${toNumber} from ${fromNumber}`);
    
    // Use fetch to make a direct HTTP request to Twilio's REST API
    const twilioEndpoint = `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`;
    
    // Format the form data for Twilio's API
    const formData = new URLSearchParams();
    formData.append('To', toNumber);
    formData.append('From', fromNumber);
    formData.append('Body', body);
    
    // Make the request with proper authentication
    const response = await fetch(twilioEndpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Authorization': `Basic ${btoa(`${accountSid}:${authToken}`)}`
      },
      body: formData
    });
    
    const responseText = await response.text();
    console.log('Twilio API response status:', response.status);
    console.log('Twilio API response body:', responseText);
    
    if (!response.ok) {
      throw new Error(`Twilio API error: Status ${response.status}, Response: ${responseText}`);
    }
    
    let data;
    try {
      data = JSON.parse(responseText);
    } catch (e) {
      console.warn('Could not parse Twilio response as JSON:', responseText);
      data = { rawResponse: responseText };
    }
    
    console.log('Twilio message sent successfully');
    return { success: true, data };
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
    console.log('SMS notification function invoked');
    const requestData = await req.json();
    
    console.log('Request data received:', JSON.stringify(requestData, null, 2));
    
    const { record, user_id, notification_phone } = requestData;
    
    if (!record) {
      throw new Error('No call record provided in request');
    }
    
    if (!notification_phone) {
      throw new Error('No notification phone number provided');
    }
    
    // Format the message based on the call details
    const message = formatSmsMessage(record);
    
    // Use the Cheslin phone number from the call record as the sender
    const fromNumber = record.cheslin_phone_number;
    const toNumber = notification_phone;
    
    console.log(`Sending SMS notification: from=${fromNumber}, to=${toNumber}`);
    const result = await sendTwilioSms(fromNumber, toNumber, message);
    
    return new Response(
      JSON.stringify({ success: true, message: 'SMS notification sent successfully', data: result }),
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
