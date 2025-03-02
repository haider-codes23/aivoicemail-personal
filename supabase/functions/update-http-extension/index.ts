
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
    // Initialize the Supabase client with the service role key
    const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
    const supabaseClient = createClient(supabaseUrl, supabaseKey);

    console.log("Starting HTTP extension update process");

    // First, create the HTTP extension
    const { data: extensionData, error: extensionError } = await supabaseClient
      .rpc('create_http_extension');
    
    if (extensionError) {
      console.error("Error creating HTTP extension:", extensionError);
      throw extensionError;
    }
    
    console.log("HTTP extension created or verified:", extensionData);

    // Update the functions to use the HTTP extension properly
    const { data: callReportingData, error: callReportingError } = await supabaseClient
      .rpc('create_report_call_trigger');
    
    if (callReportingError) {
      console.error("Error recreating call reporting trigger:", callReportingError);
      throw callReportingError;
    }
    
    console.log("Call reporting trigger updated:", callReportingData);

    // Update the SMS notification trigger
    const { data: smsNotificationData, error: smsNotificationError } = await supabaseClient
      .rpc('create_sms_notification_trigger');
    
    if (smsNotificationError) {
      console.error("Error recreating SMS notification trigger:", smsNotificationError);
      throw smsNotificationError;
    }
    
    console.log("SMS notification trigger updated:", smsNotificationData);

    return new Response(JSON.stringify({
      success: true,
      message: "HTTP extension and dependent triggers updated successfully",
      extensionData,
      callReportingData,
      smsNotificationData
    }), {
      headers: {
        ...corsHeaders,
        'Content-Type': 'application/json'
      },
      status: 200
    });
  } catch (error) {
    console.error("Error in update-http-extension function:", error);
    
    return new Response(JSON.stringify({
      success: false,
      error: error.message
    }), {
      headers: {
        ...corsHeaders,
        'Content-Type': 'application/json'
      },
      status: 500
    });
  }
});
