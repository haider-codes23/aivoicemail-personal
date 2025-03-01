
// This edge function handles SMS notifications for new calls
// It is triggered by a database trigger when a new call is inserted into the calls table
// Instead of using the Twilio SDK, we'll use a direct fetch call to the Twilio API

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.23.0';
import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { encode as base64Encode } from 'https://deno.land/std@0.177.0/encoding/base64.ts';

// Define CORS headers for cross-origin requests
// This allows the function to be called from different domains
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Set up the Supabase client with environment variables
// This allows us to interact with the database within the edge function
const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';

// Check if required environment variables are set
if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Error: Missing Supabase environment variables');
}

// Initialize Supabase client with the service role key for administrative access
const supabase = createClient(supabaseUrl, supabaseServiceKey);

serve(async (req) => {
  console.log('SMS notification function triggered with method:', req.method);
  
  // Handle CORS preflight requests for browsers
  // This is required for browser-based applications that make cross-origin requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Parse the webhook payload from the database trigger
    // This contains the call record and user information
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

    // Log the call record for debugging purposes
    console.log('Processing call record:', JSON.stringify(record));

    // Get the user settings for the Cheslin phone number associated with the call
    // This allows us to determine if SMS notifications are enabled and where to send them
    const { data: userSettings, error: settingsError } = await supabase
      .from('user_settings')
      .select('user_id, sms_notification_phone_number, enable_sms_notifications')
      .eq('cheslin_phone_number', record.cheslin_phone_number)
      .single();

    // Handle error if user settings are not found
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

    // Log the retrieved user settings
    console.log('User settings retrieved:', userSettings);

    // Check if SMS notifications are enabled for this user
    // If not, return early with a success message indicating why no SMS was sent
    if (!userSettings?.enable_sms_notifications) {
      console.log('SMS notifications are disabled for user');
      return new Response(
        JSON.stringify({ message: 'SMS notifications disabled' }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Check if a notification phone number is configured
    // If not, return early with a success message indicating the configuration issue
    if (!userSettings?.sms_notification_phone_number) {
      console.log('No notification phone number provided for user');
      return new Response(
        JSON.stringify({ message: 'No SMS notification phone number configured' }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Initialize Twilio credentials with environment variables
    const accountSid = Deno.env.get('TWILIO_ACCOUNT_SID') || '';
    const authToken = Deno.env.get('TWILIO_AUTH_TOKEN') || '';
    
    // Validate that Twilio credentials are available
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
    
    // Format the SMS message with call information
    // This creates a user-friendly notification about the new call
    const summary = record.summary || 'No summary available';
    const fromNumber = record.from_number || 'Unknown';
    const cheslinNumber = record.cheslin_phone_number;
    
    // Create the message body with relevant call information
    const messageBody = `New call received by Cheslin. Summary: ${summary}. Caller's number: ${fromNumber}. Full call transcript at usechesin.com/dashboard`;
    
    // Log the message details before sending
    console.log('Preparing to send SMS with direct API call');
    console.log('From number:', cheslinNumber);
    console.log('To number:', userSettings.sms_notification_phone_number);

    // Instead of using the Twilio SDK, we'll use a direct fetch call to the Twilio API
    // This follows the format shown in the Twilio documentation
    try {
      // Create URL for Twilio API
      const twilioApiUrl = `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`;
      
      // Create authorization header with Base64 encoded credentials
      const authHeader = `Basic ${base64Encode(`${accountSid}:${authToken}`)}`;
      
      // Create form data for the request body
      const formData = new URLSearchParams();
      formData.append('Body', messageBody);
      formData.append('To', userSettings.sms_notification_phone_number);
      formData.append('From', cheslinNumber);
      
      // Log the request details
      console.log('Sending request to Twilio API:', twilioApiUrl);
      console.log('Request headers:', { Authorization: 'Basic ***** (redacted)' });
      console.log('Request body:', formData.toString());
      
      // Send the POST request to Twilio
      const twilioResponse = await fetch(twilioApiUrl, {
        method: 'POST',
        headers: {
          'Authorization': authHeader,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: formData.toString(),
      });
      
      // Log the response status before parsing
      console.log('Twilio API response status:', twilioResponse.status);
      console.log('Twilio API response headers:', JSON.stringify(Object.fromEntries(twilioResponse.headers.entries())));
      
      // Get the response text for better error handling
      const responseText = await twilioResponse.text();
      console.log('Twilio API response text:', responseText);
      
      // Try to parse the response as JSON
      let twilioData;
      try {
        twilioData = JSON.parse(responseText);
      } catch (parseError) {
        console.error('Error parsing Twilio response as JSON:', parseError);
        twilioData = { error: 'Response is not valid JSON', raw: responseText };
      }
      
      // Check if the request was successful
      if (!twilioResponse.ok) {
        throw new Error(`Twilio API error: ${twilioData.message || twilioData.error || responseText || 'Unknown error'}`);
      }
      
      // Log successful SMS delivery
      console.log('SMS sent successfully with SID:', twilioData.sid);
      
      // Return success response with the Twilio message SID
      return new Response(
        JSON.stringify({ success: true, message: 'SMS notification sent', messageSid: twilioData.sid }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    } catch (twilioError) {
      // Handle errors from Twilio API
      console.error('Error sending SMS via Twilio API:', twilioError);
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
    // Handle any other errors in the function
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
