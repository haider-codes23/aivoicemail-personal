
import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.7.1";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    console.log('Test SMS notification function invoked');
    
    const requestData = await req.json();
    const { record, user_id, notification_phone } = requestData;
    
    console.log('Request data:', JSON.stringify({ record, user_id, notification_phone }, null, 2));
    
    if (!notification_phone) {
      throw new Error('Phone number is required');
    }
    
    // Use the provided record or create a test call record
    const testCall = record || {
      id: 'test-call-id-' + Date.now(),
      call_id: 'test-call-id-' + Date.now(),
      from_number: '+447830374310',
      cheslin_phone_number: '+447830374310', // Updated to use the correct number
      call_length: 1.5,
      summary: 'This is a test SMS notification',
      reservation_success: true,
      created_at: new Date().toISOString(),
      transcript: 'Test transcript',
      user_id: user_id || 'test-user-id',
      variables: null,
      metadata: null,
      updated_at: new Date().toISOString()
    };
    
    // Call the SMS notification function directly
    const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
    const supabase = createClient(supabaseUrl, supabaseKey);
    
    console.log('Calling SMS notification function with test data');
    
    const { data, error } = await supabase.functions.invoke('sms-call-notification', {
      body: {
        record: testCall,
        notification_phone: notification_phone,
        user_id: user_id || 'test-user-id'
      }
    });
    
    if (error) throw error;
    
    console.log('SMS notification function response:', data);
    
    return new Response(
      JSON.stringify({
        success: true,
        message: 'Test SMS notification sent successfully',
        data
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );
  } catch (error) {
    console.error('Error in test SMS notification function:', error);
    
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message || 'Failed to send test SMS notification'
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      }
    );
  }
});
