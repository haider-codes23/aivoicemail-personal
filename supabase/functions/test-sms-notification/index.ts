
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

// Function to send SMS via Twilio API using fetch
async function sendSmsNotification(to: string, from: string, message: string) {
  console.log(`Sending test SMS to ${to} from ${from}`);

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

    const responseData = await response.json();
    
    if (!response.ok) {
      throw new Error(`Twilio API error: ${responseData.message || JSON.stringify(responseData)}`);
    }
    
    console.log('Test SMS sent successfully:', responseData.sid);
    return { 
      success: true, 
      sid: responseData.sid, 
      status: responseData.status,
      message: `Message sent with SID: ${responseData.sid}`
    };
  } catch (error) {
    console.error('Failed to send test SMS:', error);
    return { 
      success: false, 
      error: error.message || 'Unknown error occurred'
    };
  }
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Get request body
    const body = await req.json();
    const { phoneNumber, cheslinNumber, message } = body;
    
    console.log('Test SMS request:', { phoneNumber, cheslinNumber, message });
    
    // Basic validation
    if (!phoneNumber || !cheslinNumber || !message) {
      return new Response(
        JSON.stringify({ 
          success: false, 
          error: 'Missing required fields: phoneNumber, cheslinNumber, or message' 
        }),
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400 
        }
      );
    }
    
    // Send test SMS notification
    const result = await sendSmsNotification(
      phoneNumber,
      cheslinNumber,
      message
    );
    
    // Return response based on SMS result
    return new Response(
      JSON.stringify({ 
        success: result.success, 
        result: result
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: result.success ? 200 : 500 
      }
    );
    
  } catch (error) {
    console.error('Error in test SMS function:', error);
    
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
