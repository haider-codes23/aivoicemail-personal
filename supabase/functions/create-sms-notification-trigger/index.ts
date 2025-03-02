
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
    console.log('Creating SMS notification trigger');
    
    // Create a Supabase client with the service role key
    const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
    const supabase = createClient(supabaseUrl, supabaseKey);
    
    // First ensure the HTTP extension exists
    console.log('Checking if HTTP extension exists...');
    const { data: httpExtData, error: httpExtError } = await supabase.rpc('create_http_extension');
    
    if (httpExtError) {
      console.error('Error creating HTTP extension:', httpExtError);
      throw new Error(`Failed to create HTTP extension: ${httpExtError.message}`);
    }
    
    console.log('HTTP extension check result:', httpExtData);
    
    // Execute the SQL function to create the SMS notification trigger
    console.log('Creating SMS notification trigger...');
    const { data, error } = await supabase.rpc('create_sms_notification_trigger');

    if (error) {
      console.error('Error creating SMS notification trigger:', error);
      throw error;
    }
    
    console.log('SMS notification trigger created successfully:', data);

    return new Response(
      JSON.stringify({
        success: true,
        message: 'SMS notification trigger created successfully',
        data
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );
  } catch (error) {
    console.error('Error creating SMS notification trigger:', error);
    
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message || 'Failed to create SMS notification trigger'
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      }
    );
  }
});
