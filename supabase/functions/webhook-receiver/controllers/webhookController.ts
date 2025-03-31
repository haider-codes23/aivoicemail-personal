
import { corsHeaders } from "../utils/corsHeaders.ts";
import { parseWebhookPayload } from "../utils/requestParser.ts";
import { processWebhookViaFunction } from "../services/webhookProcessor.ts";
import { testDatabaseConnection, createSupabaseClient } from "../utils/supabaseClient.ts";
import { validateDatabaseAccess, testTransactionBehavior, testDatabaseFunction } from "../utils/validators/webhookDataValidator.ts";

// Process the webhook call data and create a call record
export async function processWebhook(req: Request): Promise<Response> {
  console.log('🔍 DIAGNOSTIC [processWebhook]: Received webhook request');
  console.log('🔍 TIMESTAMP:', new Date().toISOString());
  console.log('🔍 DIAGNOSTIC: Request method:', req.method);
  console.log('🔍 DIAGNOSTIC: Request headers:', JSON.stringify(Object.fromEntries([...req.headers])));
  console.log('🔍 DIAGNOSTIC: Request URL:', req.url);
  
  // Log environment variables availability (without revealing values)
  console.log('🔍 DIAGNOSTIC: SUPABASE_URL available:', !!Deno.env.get('SUPABASE_URL'));
  console.log('🔍 DIAGNOSTIC: SUPABASE_SERVICE_ROLE_KEY available:', !!Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'));
  
  try {
    // First, run a database connectivity test
    console.log('🔍 DIAGNOSTIC: Running database connectivity test...');
    const connectionTest = await testDatabaseConnection();
    
    if (!connectionTest.success) {
      console.error('🚨 CRITICAL ERROR: Database connectivity test failed:', connectionTest.error);
      return new Response(
        JSON.stringify({ 
          success: false, 
          message: "Database connectivity test failed", 
          error: connectionTest.error
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 500,
        }
      );
    }
    
    console.log('✅ SUCCESS: Database connectivity test passed');
    
    // Additional deep permission validation
    const supabase = createSupabaseClient();
    const permissionCheck = await validateDatabaseAccess(supabase);
    
    if (!permissionCheck) {
      console.error('🚨 CRITICAL ERROR: Database permission validation failed');
      return new Response(
        JSON.stringify({ 
          success: false, 
          message: "Database permission validation failed",
          error: "The service account does not have sufficient permissions for required operations",
          help: "Check RLS policies for webhook_calls and calls tables. Make sure service_role has INSERT permissions."
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 500,
        }
      );
    }
    
    console.log('✅ SUCCESS: Database permission validation passed');
    
    // Test explicit transaction behavior
    const transactionTest = await testTransactionBehavior(supabase);
    
    if (!transactionTest) {
      console.error('🚨 CRITICAL ERROR: Transaction test failed - data may not be committing to database');
      return new Response(
        JSON.stringify({ 
          success: false, 
          message: "Transaction test failed",
          error: "Database transactions may not be committing properly",
          help: "This may be due to RLS policies or database connectivity issues."
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 500,
        }
      );
    }
    
    console.log('✅ SUCCESS: Transaction test passed - database commits are working');
    
    // Test the database function specifically
    const dbFunctionTest = await testDatabaseFunction(supabase);
    
    if (!dbFunctionTest) {
      console.error('🚨 CRITICAL ERROR: Database function test failed - fallback to direct mode may be necessary');
      console.log('🔍 DIAGNOSTIC: Will attempt to continue with direct processing mode');
      // We'll continue despite this error, as we have a fallback mechanism
    } else {
      console.log('✅ SUCCESS: Database function test passed - proceeding with function-based processing');
    }
    
    // Get the webhook payload with enhanced error handling
    let webhookData;
    try {
      console.log('🔍 DIAGNOSTIC: Parsing webhook payload...');
      webhookData = await parseWebhookPayload(req);
      console.log('✅ SUCCESS: Webhook payload parsed successfully');
      console.log('📊 WEBHOOK DATA KEYS:', Object.keys(webhookData || {}));
    } catch (parseError) {
      console.error('🚨 CRITICAL ERROR: Failed to parse webhook payload:', parseError);
      console.error('Stack trace:', parseError.stack);
      return new Response(
        JSON.stringify({ 
          success: false, 
          message: "Failed to parse webhook payload",
          error: parseError.message,
          stack: parseError.stack
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400,
        }
      );
    }

    try {
      // Process the webhook data with the database function as primary path
      console.log('🔍 DIAGNOSTIC: Beginning webhook data processing via database function...');
      console.log('🔍 TIMESTAMP [pre-process]:', new Date().toISOString());
      
      const result = await processWebhookViaFunction(webhookData, supabase);
      
      console.log('🔍 TIMESTAMP [post-process]:', new Date().toISOString());
      console.log('✅ SUCCESS: Webhook processing completed successfully');
      console.log('📊 PROCESSING RESULT:', JSON.stringify(result));
      
      if (!result.success) {
        console.error('🚨 ERROR: Processing reported error:', result.error);
        return new Response(JSON.stringify({ 
          success: false,
          message: "Webhook processing failed",
          error: result.error
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 500,
        });
      }
      
      // Verify record existence with explicit query
      if (result.webhook_id) {
        console.log('🔍 DIAGNOSTIC: Verifying webhook record in database...');
        
        const { data: verifyData, error: verifyError } = await supabase
          .from('webhook_calls')
          .select('*')
          .eq('id', result.webhook_id)
          .maybeSingle();
          
        if (verifyError) {
          console.error('🚨 ERROR: Verification query failed:', verifyError.message);
        } else if (verifyData) {
          console.log('✅ FINAL VERIFICATION: Webhook record confirmed in database with ID:', verifyData.id);
        } else {
          console.error('🚨 ERROR: Verification query returned no data despite successful processing');
        }
      }
      
      return new Response(JSON.stringify({ 
        success: true,
        message: "Webhook processed successfully",
        call_id: result.call_record_id,
        webhook_id: result.webhook_id
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      });
    } catch (callProcessingError) {
      console.error('🚨 ERROR: Error processing call data:', callProcessingError.message);
      console.error('Stack trace:', callProcessingError.stack);
      console.error('Error type:', callProcessingError.constructor.name);
      
      return new Response(
        JSON.stringify({ 
          success: false, 
          message: "Webhook processing failed",
          error: callProcessingError.message,
          stack: callProcessingError.stack,
          errorType: callProcessingError.constructor.name
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 500,
        }
      );
    }
  } catch (error) {
    console.error('🚨 CRITICAL ERROR: Unhandled error processing webhook:', error.message);
    console.error('Stack trace:', error.stack);
    console.error('Error type:', error.constructor.name);
    
    return new Response(
      JSON.stringify({ 
        success: false, 
        message: "Critical error in webhook processing",
        error: error.message,
        stack: error.stack,
        errorType: error.constructor.name
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
}
