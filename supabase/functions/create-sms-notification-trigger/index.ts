
import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.7.1";

// CORS headers for all responses
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log("Starting SMS notification trigger creation...");
    
    // Get Supabase connection details from environment
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    
    if (!supabaseUrl || !supabaseServiceKey) {
      throw new Error("Missing Supabase credentials");
    }
    
    // Create Supabase client
    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    
    // First, ensure the HTTP extension exists
    console.log("Creating the HTTP extension if it doesn't exist...");
    
    try {
      const { data: extensionData, error: extensionError } = await supabase.rpc('create_http_extension');
      
      if (extensionError) {
        throw extensionError;
      }
      
      console.log("HTTP extension created or already exists");
    } catch (extError) {
      console.error("Error creating HTTP extension:", extError);
      // Continue anyway in case it's already created
    }
    
    // Create the SMS notification function
    console.log("Creating SMS notification function...");
    
    // SQL to create the function
    const createFunctionSQL = `
    CREATE OR REPLACE FUNCTION public.notify_call_via_sms()
    RETURNS TRIGGER AS $$
    DECLARE
      v_settings RECORD;
      v_payload JSONB;
      v_response JSONB;
    BEGIN
      -- Look up user settings based on the user_id in the newly inserted call
      SELECT * INTO v_settings FROM user_settings 
      WHERE user_id = NEW.user_id 
      AND enable_sms_notifications = true
      AND sms_notification_phone_number IS NOT NULL
      AND cheslin_phone_number IS NOT NULL;
      
      -- Only proceed if the user has SMS notifications enabled
      IF FOUND THEN
        -- Prepare the payload for the SMS notification
        v_payload = jsonb_build_object(
          'notification_phone', v_settings.sms_notification_phone_number,
          'record', row_to_json(NEW)::jsonb
        );
        
        -- Send the HTTP request to the edge function
        SELECT content INTO v_response FROM http((
          'POST',
          'https://nbilomktthuilfrrvokw.supabase.co/functions/v1/sms-call-notification',
          ARRAY[http_header('Content-Type', 'application/json')],
          v_payload::text,
          NULL
        )::http_request);
        
        -- Log the response
        INSERT INTO public.logs (event_type, message, details)
        VALUES ('sms_notification', 'SMS notification sent', v_response::jsonb);
      END IF;
      
      RETURN NEW;
    EXCEPTION WHEN OTHERS THEN
      -- Log any errors but allow the transaction to complete
      INSERT INTO public.logs (event_type, message, details)
      VALUES ('sms_notification_error', SQLERRM, jsonb_build_object('call_id', NEW.id));
      
      RETURN NEW;
    END;
    $$ LANGUAGE plpgsql;
    `;
    
    // Create the logs table if it doesn't exist
    const createLogsTableSQL = `
    CREATE TABLE IF NOT EXISTS public.logs (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      event_type TEXT NOT NULL,
      message TEXT NOT NULL,
      details JSONB,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
    );
    `;
    
    try {
      // Create logs table first
      const { error: logsTableError } = await supabase.rpc('query', { 
        query_text: createLogsTableSQL 
      });
      
      if (logsTableError) {
        throw logsTableError;
      }
      
      // Then create function
      const { error: functionError } = await supabase.rpc('query', { 
        query_text: createFunctionSQL 
      });
      
      if (functionError) {
        throw functionError;
      }
      
      console.log("SMS notification function created successfully");
    } catch (funcError) {
      console.error("Error creating SMS notification function:", funcError);
      throw funcError;
    }
    
    // Create the trigger
    console.log("Creating SMS notification trigger...");
    
    const createTriggerSQL = `
    DROP TRIGGER IF EXISTS notify_call_via_sms ON public.calls;
    
    CREATE TRIGGER notify_call_via_sms
    AFTER INSERT ON public.calls
    FOR EACH ROW
    EXECUTE FUNCTION public.notify_call_via_sms();
    `;
    
    try {
      const { error: triggerError } = await supabase.rpc('query', { 
        query_text: createTriggerSQL 
      });
      
      if (triggerError) {
        throw triggerError;
      }
      
      console.log("SMS notification trigger created successfully");
    } catch (triggerError) {
      console.error("Error creating SMS notification trigger:", triggerError);
      throw triggerError;
    }
    
    // Return success
    return new Response(
      JSON.stringify({
        success: true,
        message: "SMS notification trigger created successfully"
      }),
      {
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json"
        },
        status: 200
      }
    );
  } catch (error) {
    console.error("Error creating SMS notification trigger:", error);
    
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message
      }),
      {
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json"
        },
        status: 500
      }
    );
  }
});
