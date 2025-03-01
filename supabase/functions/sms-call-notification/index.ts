
// Follow this setup guide to integrate the Deno runtime into your application:
// https://deno.land/manual/examples/deploy_deno_apps

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.23.0';
import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { Twilio } from 'https://esm.sh/twilio@4.20.0';

// Define CORS headers
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Set up the Supabase client
const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Error: Missing Supabase environment variables');
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

serve(async (req) => {
  console.log('SMS notification function triggered with method:', req.method);
  
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // This function will be triggered by a database insert via webhook
    // Parse the request body if it exists
    const body = await req.json();
    console.log('Request body received:', JSON.stringify(body));
    
    const record = body.record;

    if (!record) {
      console.error('No record provided in the request body');
      return new Response(
        JSON.stringify({ error: 'No record provided', body: body }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('Processing call record:', JSON.stringify(record));

    // Get the user settings for the Cheslin phone number
    const { data: userSettings, error: settingsError } = await supabase
      .from('user_settings')
      .select('user_id, sms_notification_phone_number, enable_sms_notifications')
      .eq('cheslin_phone_number', record.cheslin_phone_number)
      .single();

    if (settingsError) {
      console.error('Error fetching user settings:', settingsError);
      return new Response(
        JSON.stringify({ 
          error: 'User settings not found', 
          details: settingsError,
          cheslin_phone_number: record.cheslin_phone_number 
        }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('User settings retrieved:', userSettings);

    // Check if SMS notifications are enabled and a phone number is provided
    if (!userSettings?.enable_sms_notifications) {
      console.log('SMS notifications are disabled for user');
      return new Response(
        JSON.stringify({ message: 'SMS notifications disabled' }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (!userSettings?.sms_notification_phone_number) {
      console.log('No notification phone number provided for user');
      return new Response(
        JSON.stringify({ message: 'No SMS notification phone number configured' }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Initialize Twilio client
    const accountSid = Deno.env.get('TWILIO_ACCOUNT_SID') || '';
    const authToken = Deno.env.get('TWILIO_AUTH_TOKEN') || '';
    
    if (!accountSid || !authToken) {
      console.error('Twilio credentials not found', {
        accountSidExists: !!accountSid,
        authTokenExists: !!authToken
      });
      return new Response(
        JSON.stringify({ error: 'Twilio credentials not configured' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    
    console.log('Twilio credentials found, initializing client');
    const client = new Twilio(accountSid, authToken);

    // Format the SMS message
    const summary = record.summary || 'No summary available';
    const fromNumber = record.from_number || 'Unknown';
    const cheslinNumber = record.cheslin_phone_number;
    
    const messageBody = `New call received by Cheslin. Summary: ${summary}. Caller's number: ${fromNumber}. Full call transcript at usechesin.com/dashboard`;
    
    console.log('Sending SMS with message:', messageBody);
    console.log('From number:', cheslinNumber);
    console.log('To number:', userSettings.sms_notification_phone_number);

    // Send the SMS
    try {
      // Using Twilio's create method to send the message
      const messageResult = await client.messages.create({
        body: messageBody,
        from: cheslinNumber,
        to: userSettings.sms_notification_phone_number,
      });

      console.log('SMS sent successfully with SID:', messageResult.sid);
      
      return new Response(
        JSON.stringify({ success: true, message: 'SMS notification sent', messageSid: messageResult.sid }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    } catch (twilioError) {
      console.error('Error sending SMS via Twilio:', twilioError);
      return new Response(
        JSON.stringify({ 
          error: 'Failed to send SMS', 
          details: twilioError.message,
          stack: twilioError.stack
        }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
  } catch (error) {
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
