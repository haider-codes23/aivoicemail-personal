
// This edge function will create a database trigger to call the report-call-to-stripe function
// when a new call is inserted into the calls table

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

    // Initialize Supabase client with service role key
    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    
    // First, try to create the HTTP extension directly
    const { error: extError } = await supabase.rpc('create_http_extension');
    
    if (extError) {
      console.log('Note: HTTP extension might already exist or failed to create:', extError.message);
      // Continue anyway, as the extension might already exist
    } else {
      console.log('Successfully created HTTP extension');
    }
    
    // Then call the create_report_call_trigger function
    const { data, error } = await supabase.rpc('create_report_call_trigger');
    
    if (error) {
      console.error('Error creating trigger:', error);
      throw error;
    }
    
    console.log('Trigger created successfully:', data);
    
    // Return success response
    return new Response(
      JSON.stringify({
        success: true,
        message: 'Report call trigger created successfully',
        data
      }),
      { 
        headers: { 
          ...corsHeaders,
          'Content-Type': 'application/json' 
        } 
      }
    );
  } catch (error) {
    console.error('Error:', error.message);
    
    // Return error response
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message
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
