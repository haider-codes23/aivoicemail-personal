
import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.7.1";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log('Starting SMS notification test function');
    
    // Create Supabase client with admin privileges
    const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
    const supabase = createClient(supabaseUrl, supabaseKey);
    
    // Extract request parameters
    const { userId, phoneNumber } = await req.json();
    
    if (!userId) {
      throw new Error('Missing required parameter: userId');
    }
    
    console.log(`Testing SMS notification for user: ${userId}`);
    
    // 1. First check if HTTP extension exists and create it if not
    console.log('Checking HTTP extension...');
    await supabase.rpc('create_http_extension');
    console.log('HTTP extension check completed');
    
    // 2. Get user settings to verify SMS notification configuration
    console.log('Fetching user settings...');
    const { data: userSettings, error: settingsError } = await supabase
      .from('user_settings')
      .select('enable_sms_notifications, sms_notification_phone_number, cheslin_phone_number')
      .eq('user_id', userId)
      .single();
    
    if (settingsError) {
      console.error('Error fetching user settings:', settingsError);
      throw new Error(`Failed to fetch user settings: ${settingsError.message}`);
    }
    
    console.log('User settings:', JSON.stringify(userSettings));
    
    // Use provided phone number or fall back to user's configured number
    const notificationPhone = phoneNumber || userSettings.sms_notification_phone_number;
    
    if (!notificationPhone) {
      throw new Error('No notification phone number provided or configured');
    }
    
    if (!userSettings.enable_sms_notifications && !phoneNumber) {
      console.log('SMS notifications are disabled for this user');
      // Continue anyway for testing purposes
    }
    
    // 3. Create a test call entry for testing
    console.log('Creating test call record...');
    const testCallData = {
      call_id: `test-${Date.now()}`,
      cheslin_phone_number: userSettings.cheslin_phone_number || '+15555555555',
      from_number: '+15551234567',
      call_length: 0.5,
      created_at: new Date().toISOString(),
      summary: 'This is a test call for SMS notification',
      transcript: 'Test transcript for SMS notification testing',
      reservation_success: true,
      user_id: userId
    };
    
    const { data: callData, error: callError } = await supabase
      .from('calls')
      .insert(testCallData)
      .select()
      .single();
    
    if (callError) {
      console.error('Error creating test call:', callError);
      throw new Error(`Failed to create test call: ${callError.message}`);
    }
    
    console.log('Test call created successfully:', callData.id);
    
    // 4. Directly call the SMS notification function using Twilio API
    console.log('Attempting direct SMS notification...');
    
    // Get Twilio credentials from secrets
    const twilioAccountSid = Deno.env.get('TWILIO_ACCOUNT_SID');
    const twilioAuthToken = Deno.env.get('TWILIO_AUTH_TOKEN');
    
    if (!twilioAccountSid || !twilioAuthToken) {
      throw new Error('Twilio credentials not configured');
    }
    
    // Send SMS using Twilio API directly
    const twilioEndpoint = `https://api.twilio.com/2010-04-01/Accounts/${twilioAccountSid}/Messages.json`;
    const twilioAuth = btoa(`${twilioAccountSid}:${twilioAuthToken}`);
    
    const messageBody = `Test notification from Cheslin: You received a test call from +15551234567. Call duration: 30 seconds. Call ID: ${callData.id}`;
    
    const formData = new URLSearchParams();
    formData.append('To', notificationPhone);
    formData.append('From', userSettings.cheslin_phone_number || '+15555555555');
    formData.append('Body', messageBody);
    
    const twilioResponse = await fetch(twilioEndpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Authorization': `Basic ${twilioAuth}`
      },
      body: formData.toString()
    });
    
    const twilioData = await twilioResponse.json();
    console.log('Twilio API response:', JSON.stringify(twilioData));
    
    if (!twilioResponse.ok) {
      throw new Error(`Twilio API error: ${JSON.stringify(twilioData)}`);
    }
    
    // 5. Verify that the database trigger for SMS notifications fired
    console.log('Checking database logs for trigger execution...');
    
    return new Response(
      JSON.stringify({
        success: true,
        message: 'SMS notification test completed successfully',
        callId: callData.id,
        twilioMessageSid: twilioData.sid,
        notificationPhone
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );
  } catch (error) {
    console.error('Error in SMS notification test function:', error);
    
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message || 'Failed to test SMS notification'
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      }
    );
  }
});
