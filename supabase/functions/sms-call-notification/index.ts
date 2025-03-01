
// This edge function handles SMS notifications for new calls
// It is triggered by a database trigger when a new call is inserted into the calls table
// Uses direct HTTP fetch calls to the Twilio API without any SDK

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.24.0';
import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { encode as base64Encode } from 'https://deno.land/std@0.177.0/encoding/base64.ts';

// Define CORS headers for cross-origin requests
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Type definitions for improved code clarity
interface CallRecord {
  id: string;
  call_id: string;
  from_number: string;
  cheslin_phone_number: string;
  summary: string;
  transcript: string;
  [key: string]: any;
}

interface UserSettings {
  user_id: string;
  sms_notification_phone_number: string | null;
  enable_sms_notifications: boolean | null;
  [key: string]: any;
}

interface TwilioResponse {
  sid?: string;
  error_code?: string;
  error_message?: string;
  status?: string;
  [key: string]: any;
}

// Initialize Supabase client
function initSupabaseClient() {
  const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
  const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';

  if (!supabaseUrl || !supabaseServiceKey) {
    console.error('Error: Missing Supabase environment variables');
    throw new Error('Missing Supabase environment variables');
  }

  return createClient(supabaseUrl, supabaseServiceKey);
}

// Fetch user settings for a given Cheslin phone number
async function getUserSettings(supabase, cheslinPhoneNumber) {
  console.log('Fetching user settings for Cheslin phone number:', cheslinPhoneNumber);
  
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
  return data;
}

// Check if SMS notifications are enabled for the user
function areSmsNotificationsEnabled(userSettings) {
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

// Get Twilio credentials from environment variables
function getTwilioCredentials() {
  const accountSid = Deno.env.get('TWILIO_ACCOUNT_SID') || '';
  const authToken = Deno.env.get('TWILIO_AUTH_TOKEN') || '';
  
  if (!accountSid || !authToken) {
    console.error('Twilio credentials not found', {
      accountSidExists: !!accountSid,
      authTokenExists: !!authToken
    });
    throw new Error('Twilio credentials not configured');
  }
  
  return { accountSid, authToken };
}

// Format the SMS message with call information
function formatSmsMessage(callRecord) {
  const summary = callRecord.summary || 'No summary available';
  const fromNumber = callRecord.from_number || 'Unknown';
  
  return `New call received by Cheslin. Summary: ${summary}. Caller's number: ${fromNumber}. Full call transcript at usechesin.com/dashboard`;
}

// Send the SMS using Twilio API
async function sendTwilioSms(fromPhoneNumber, toPhoneNumber, messageBody, credentials) {
  console.log('Preparing to send SMS with direct API call');
  console.log('From number (Cheslin):', fromPhoneNumber);
  console.log('To number (User notification):', toPhoneNumber);
  console.log('Message body:', messageBody);
  
  const { accountSid, authToken } = credentials;
  const twilioApiUrl = `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`;
  const authHeader = `Basic ${base64Encode(`${accountSid}:${authToken}`)}`;
  
  const formData = new URLSearchParams();
  formData.append('Body', messageBody);
  formData.append('To', toPhoneNumber);
  formData.append('From', fromPhoneNumber);
  
  console.log('Sending request to Twilio API:', twilioApiUrl);
  console.log('Request headers:', { Authorization: 'Basic ***** (redacted)' });
  console.log('Request body:', formData.toString());
  
  const response = await fetch(twilioApiUrl, {
    method: 'POST',
    headers: {
      'Authorization': authHeader,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: formData.toString(),
  });
  
  console.log('Twilio API response status:', response.status);
  console.log('Twilio API response headers:', JSON.stringify(Object.fromEntries(response.headers.entries())));
  
  const responseText = await response.text();
  console.log('Twilio API response text:', responseText);
  
  let parsedResponse;
  try {
    parsedResponse = JSON.parse(responseText);
  } catch (parseError) {
    console.error('Error parsing Twilio response as JSON:', parseError);
    throw new Error(`Invalid Twilio response: ${responseText}`);
  }
  
  if (!response.ok) {
    throw new Error(`Twilio API error: ${parsedResponse.message || parsedResponse.error_message || responseText || 'Unknown error'}`);
  }
  
  console.log('SMS sent successfully with SID:', parsedResponse.sid);
  return parsedResponse;
}

// Process a new call record and send notification if enabled
async function processCallRecord(record) {
  console.log('Processing call record:', JSON.stringify(record));
  
  const supabase = initSupabaseClient();
  
  try {
    // Get user settings for the Cheslin phone number
    const userSettings = await getUserSettings(supabase, record.cheslin_phone_number);
    
    // Check if SMS notifications are enabled
    if (!areSmsNotificationsEnabled(userSettings)) {
      return { success: false, message: 'SMS notifications disabled or no phone number configured' };
    }
    
    // Get Twilio credentials
    const twilioCredentials = getTwilioCredentials();
    
    // Format message and prepare to send
    const messageBody = formatSmsMessage(record);
    const fromPhoneNumber = record.cheslin_phone_number;
    const toPhoneNumber = userSettings.sms_notification_phone_number;
    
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
    throw error;
  }
}

// Main request handler
serve(async (req) => {
  console.log('SMS notification function triggered with method:', req.method);
  
  // Handle CORS preflight requests for browsers
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Parse the webhook payload from the database trigger
    const body = await req.json();
    console.log('Request body received:', JSON.stringify(body));
    
    // Extract the call record from the webhook payload
    const record = body.record;

    // Validate that a record was provided in the webhook
    if (!record) {
      console.error('No record provided in the request body');
      return new Response(
        JSON.stringify({ error: 'No record provided', body: body }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Process the call record and send notification
    const result = await processCallRecord(record);
    
    return new Response(
      JSON.stringify(result),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    // Handle any errors in the function
    console.error('Error in SMS notification function:', error);
    return new Response(
      JSON.stringify({ 
        error: 'Internal server error', 
        details: error.message,
        stack: error.stack
      }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
