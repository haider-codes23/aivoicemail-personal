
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
  console.log('🔍 DIAGNOSTIC: Request URL:', req.url);
  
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
    
    // Create Supabase client for database operations
    const supabase = createSupabaseClient();
    
    // Additional deep permission validation
    const permissionCheck = await validateDatabaseAccess(supabase);
    
    if (!permissionCheck) {
      console.error('🚨 CRITICAL ERROR: Database permission validation failed');
      return new Response(
        JSON.stringify({ 
          success: false, 
          message: "Database permission validation failed",
          error: "The service account does not have sufficient permissions"
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 500,
        }
      );
    }
    
    console.log('✅ SUCCESS: Database permission validation passed');
    
    // Test transaction behavior
    const transactionTest = await testTransactionBehavior(supabase);
    
    if (!transactionTest) {
      console.error('🚨 CRITICAL ERROR: Transaction test failed');
      // Continue despite this error - we'll try to process anyway
      console.log('⚠️ WARNING: Continuing despite transaction test failure');
    } else {
      console.log('✅ SUCCESS: Transaction test passed');
    }
    
    // Test the database function
    const dbFunctionTest = await testDatabaseFunction(supabase);
    
    if (!dbFunctionTest) {
      console.error('🚨 WARNING: Database function test failed - but we will try to process anyway');
    } else {
      console.log('✅ SUCCESS: Database function test passed');
    }
    
    // Get the webhook payload with enhanced error handling
    try {
      console.log('🔍 DIAGNOSTIC: Parsing webhook payload...');
      const webhookData = await parseWebhookPayload(req);
      
      if (!webhookData) {
        console.error('🚨 ERROR: Webhook payload is null or empty');
        return new Response(
          JSON.stringify({
            success: false,
            message: "Webhook payload is empty or invalid"
          }),
          {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 400,
          }
        );
      }
      
      console.log('✅ SUCCESS: Webhook payload parsed successfully');
      console.log('📊 WEBHOOK DATA KEYS:', Object.keys(webhookData));

      // Process the webhook data with simplified approach
      console.log('🔍 DIAGNOSTIC: Beginning webhook data processing...');
      
      const result = await processWebhookViaFunction(webhookData, supabase);
      
      console.log('🔍 PROCESSING RESULT:', JSON.stringify(result));
      
      if (!result.success) {
        console.error('🚨 ERROR: Processing reported failure:', result.error);
        return new Response(
          JSON.stringify({ 
            success: false,
            message: "Webhook processing failed",
            error: result.error
          }),
          {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 500,
          }
        );
      }
      
      return new Response(
        JSON.stringify({ 
          success: true,
          message: "Webhook processed successfully",
          call_id: result.call_record_id,
          webhook_id: result.webhook_id
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200,
        }
      );
    } catch (error) {
      console.error('🚨 ERROR: Error processing webhook:', error.message);
      console.error('Stack trace:', error.stack);
      
      return new Response(
        JSON.stringify({ 
          success: false, 
          message: "Webhook processing failed",
          error: error.message,
          stack: error.stack
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 500,
        }
      );
    }
  } catch (error) {
    console.error('🚨 CRITICAL ERROR: Unhandled error:', error.message);
    console.error('Stack trace:', error.stack);
    
    return new Response(
      JSON.stringify({ 
        success: false, 
        message: "Critical error in webhook processing",
        error: error.message,
        stack: error.stack
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
}
