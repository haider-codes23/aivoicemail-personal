
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.38.4';

// CORS headers for browser requests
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
    console.log("Starting SMS notification trigger creation...");
    
    // Get environment variables
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    
    if (!supabaseUrl || !supabaseServiceKey) {
      throw new Error('Missing Supabase credentials');
    }

    // Initialize Supabase client with service role key
    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    
    console.log("Creating the HTTP extension if it doesn't exist...");
    try {
      // Create the HTTP extension if it doesn't exist
      await supabase.rpc('create_http_extension');
      console.log("HTTP extension created or already exists");
    } catch (extError) {
      console.error("Error creating HTTP extension:", extError);
      // Continue anyway, as it might already exist
    }
    
    // SQL for creating the SMS notification function
    const createFunction = `
    CREATE OR REPLACE FUNCTION public.send_sms_notification()
    RETURNS trigger
    LANGUAGE plpgsql
    SECURITY DEFINER
    AS $$
    BEGIN
      -- Add detailed logging to help debug
      RAISE LOG 'SMS notification trigger fired for call ID: %, phone: %, from: %',
        NEW.id,
        NEW.cheslin_phone_number,
        NEW.from_number;
        
      -- Check if SMS notifications are enabled for this user and they have a notification phone number
      DECLARE
        sms_enabled BOOLEAN;
        notification_phone TEXT;
        user_id UUID;
        is_advanced_ai BOOLEAN;
        response JSONB;
      BEGIN
        -- Find the user settings based on the cheslin_phone_number
        SELECT us.user_id, 
               us.enable_sms_notifications, 
               us.sms_notification_phone_number,
               us.is_advanced_ai
        INTO user_id, sms_enabled, notification_phone, is_advanced_ai
        FROM public.user_settings us
        WHERE us.cheslin_phone_number = NEW.cheslin_phone_number;
        
        RAISE LOG 'User settings check - User ID: %, SMS Enabled: %, Notification Phone: %, Advanced AI: %',
          user_id,
          sms_enabled,
          notification_phone,
          is_advanced_ai;
          
        -- Only proceed if we found the user and SMS notifications are enabled
        IF user_id IS NULL THEN
          RAISE LOG 'SMS notification aborted: No user found for cheslin number: %', NEW.cheslin_phone_number;
          RETURN NEW;
        END IF;
        
        IF NOT sms_enabled THEN
          RAISE LOG 'SMS notification aborted: SMS notifications disabled for user: %', user_id;
          RETURN NEW;
        END IF;
        
        IF notification_phone IS NULL OR notification_phone = '' THEN
          RAISE LOG 'SMS notification aborted: No notification phone number set for user: %', user_id;
          RETURN NEW;
        END IF;
        
        -- Call the edge function to send the SMS
        SELECT
          content::jsonb
        INTO
          response
        FROM
          extensions.http_post(
            url := '${supabaseUrl}/functions/v1/sms-call-notification',
            headers := '{"Content-Type": "application/json", "Authorization": "Bearer ${supabaseServiceKey}"}'::jsonb,
            body := json_build_object(
              'record', to_jsonb(NEW),
              'notification_phone', notification_phone
            )::text
          );
          
        RAISE LOG 'SMS notification response: %', response;
      EXCEPTION WHEN OTHERS THEN
        -- Log errors but don't fail the transaction
        RAISE LOG 'Error in send_sms_notification(): % - %', SQLSTATE, SQLERRM;
      END;
      
      RETURN NEW;
    END;
    $$;
    `;
    
    // SQL for creating the trigger
    const createTrigger = `
    -- Drop the trigger if it exists
    DROP TRIGGER IF EXISTS send_sms_on_new_call ON public.calls;
    
    -- Create the trigger
    CREATE TRIGGER send_sms_on_new_call
    AFTER INSERT ON public.calls
    FOR EACH ROW
    EXECUTE FUNCTION public.send_sms_notification();
    `;
    
    console.log("Creating SMS notification function...");
    try {
      // Execute the SQL to create the function
      await supabase.rpc(
        'sql_query',
        { query: createFunction }
      );
      console.log("SMS notification function created successfully");
    } catch (funcError) {
      console.error("Error creating SMS notification function:", funcError);
      throw funcError;
    }
    
    console.log("Creating SMS notification trigger...");
    try {
      // Execute the SQL to create the trigger
      await supabase.rpc(
        'sql_query',
        { query: createTrigger }
      );
      console.log("SMS notification trigger created successfully");
    } catch (triggerError) {
      console.error("Error creating SMS notification trigger:", triggerError);
      throw triggerError;
    }
    
    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'SMS notification trigger created successfully'
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  } catch (error) {
    console.error('Error creating SMS notification trigger:', error);
    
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
