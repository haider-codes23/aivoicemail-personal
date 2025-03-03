
// Follow this setup guide to integrate the Twilio API:
// https://www.twilio.com/docs/sms/quickstart/node
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.38.3';

// CORS headers for browser requests
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Create Supabase client
const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const supabase = createClient(supabaseUrl, supabaseServiceKey);

// Twilio credentials
const twilioAccountSid = Deno.env.get('TWILIO_ACCOUNT_SID')!;
const twilioAuthToken = Deno.env.get('TWILIO_AUTH_TOKEN')!;

// Function to send SMS via Twilio API using fetch instead of SDK
async function sendSmsNotification(to: string, from: string, message: string) {
  console.log(`Sending SMS to ${to} from ${from}`);

  const url = `https://api.twilio.com/2010-04-01/Accounts/${twilioAccountSid}/Messages.json`;
  const auth = btoa(`${twilioAccountSid}:${twilioAuthToken}`);
  
  const formData = new URLSearchParams();
  formData.append('To', to);
  formData.append('From', from);
  formData.append('Body', message);

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${auth}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: formData.toString(),
    });

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(`Twilio API error: ${data.message || JSON.stringify(data)}`);
    }
    
    console.log('SMS sent successfully:', data.sid);
    return { success: true, sid: data.sid };
  } catch (error) {
    console.error('Failed to send SMS:', error);
    return { success: false, error: error.message };
  }
}

// Function to format a call notification message
function formatCallMessage(call: any) {
  const date = new Date(call.created_at).toLocaleString();
  let message = `New call received at ${date} from ${call.from_number}.`;
  
  if (call.call_length) {
    message += ` Call duration: ${call.call_length} minutes.`;
  }
  
  if (call.summary) {
    message += `\n\nSummary: ${call.summary}`;
  }
  
  if (call.reservation_success) {
    message += `\n\nA booking was made during this call.`;
  }
  
  return message;
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Get request body
    const body = await req.json();
    const { record, notification_phone } = body;
    
    console.log('Received notification request:', { record, notification_phone });
    
    // Basic validation
    if (!record || !notification_phone) {
      return new Response(
        JSON.stringify({ 
          success: false, 
          error: 'Missing required fields: record or notification_phone' 
        }),
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400 
        }
      );
    }
    
    // Fetch the cheslin_phone_number from the record
    const cheslinPhoneNumber = record.cheslin_phone_number;
    
    if (!cheslinPhoneNumber) {
      return new Response(
        JSON.stringify({ 
          success: false, 
          error: 'Missing cheslin_phone_number in call record' 
        }),
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400 
        }
      );
    }
    
    // Format notification message
    const message = formatCallMessage(record);
    
    // Send SMS notification
    const result = await sendSmsNotification(
      notification_phone,
      cheslinPhoneNumber, // From your Cheslin number
      message
    );
    
    if (!result.success) {
      return new Response(
        JSON.stringify({ success: false, error: result.error }),
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 500 
        }
      );
    }
    
    // Return success response
    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'SMS notification sent successfully',
        sid: result.sid
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
    
  } catch (error) {
    console.error('Error in SMS notification function:', error);
    
    // Return error response
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message || 'Unknown error occurred' 
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500 
      }
    );
  }
});
