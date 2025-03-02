
// This edge function manually triggers the reporting of a call to Stripe for billing

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.38.4';

// CORS headers
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Get environment variables
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    
    if (!supabaseUrl || !supabaseServiceKey) {
      throw new Error('Missing Supabase credentials');
    }

    // Parse the request body
    const body = await req.json();
    console.log('Test call reporting requested for call:', JSON.stringify(body));
    
    // Extract the call ID
    const callId = body.callId;
    if (!callId) {
      throw new Error('No call ID provided');
    }
    
    // Initialize Supabase client with service role key
    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    
    // Get the call data
    console.log(`Fetching call data for ID: ${callId}`);
    const { data: callData, error: callError } = await supabase
      .from('calls')
      .select('*')
      .eq('id', callId)
      .single();
      
    if (callError || !callData) {
      console.error('Error fetching call data:', callError);
      throw new Error(`Could not find call with ID: ${callId}`);
    }
    
    console.log(`Found call data:`, callData);
    
    // Call the report-call-to-stripe function
    console.log('Calling report-call-to-stripe function');
    const response = await fetch(
      `${supabaseUrl}/functions/v1/report-call-to-stripe`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${supabaseServiceKey}`
        },
        body: JSON.stringify({
          record: callData,
          type: 'test',
          table: 'calls',
          schema: 'public'
        })
      }
    );
    
    // Parse the response
    const result = await response.json();
    console.log('Report call to Stripe response:', result);
    
    // Return the result
    return new Response(
      JSON.stringify({
        success: true,
        message: 'Test call reporting completed',
        result
      }),
      { 
        headers: { 
          ...corsHeaders,
          'Content-Type': 'application/json' 
        } 
      }
    );
  } catch (error) {
    console.error('Error testing call reporting:', error);
    
    // Return error response
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message || 'Error testing call reporting'
      }),
      { 
        status: 500,
        headers: { 
          ...corsHeaders,
          'Content-Type': 'application/json' 
        } 
      }
    );
  }
});
