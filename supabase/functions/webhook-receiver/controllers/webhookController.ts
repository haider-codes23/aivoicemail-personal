
import { corsHeaders } from "../utils/corsHeaders.ts";
import { parseWebhookPayload } from "../utils/requestParser.ts";
import { processWebhookData } from "../services/webhookProcessor.ts";
import { testDatabaseConnection } from "../utils/supabaseClient.ts";

// Process the webhook call data and create a call record
export async function processWebhook(req: Request): Promise<Response> {
  console.log('🔍 DIAGNOSTIC [processWebhook]: Received webhook request');
  console.log('🔍 TIMESTAMP:', new Date().toISOString());
  console.log('🔍 DIAGNOSTIC: Request method:', req.method);
  console.log('🔍 DIAGNOSTIC: Request headers:', JSON.stringify(Object.fromEntries([...req.headers])));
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
      // Process the webhook data with enhanced logging
      console.log('🔍 DIAGNOSTIC: Beginning webhook data processing...');
      console.log('🔍 TIMESTAMP [pre-process]:', new Date().toISOString());
      
      const result = await processWebhookData(webhookData);
      
      console.log('🔍 TIMESTAMP [post-process]:', new Date().toISOString());
      console.log('✅ SUCCESS: Webhook processing completed successfully');
      console.log('📊 PROCESSING RESULT:', JSON.stringify({
        success: result.success,
        callRecordId: result.callRecord?.id
      }));
      
      return new Response(JSON.stringify({ 
        success: true,
        message: "Webhook processed successfully",
        call_id: result.callRecord?.id
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      });
    } catch (callProcessingError) {
      console.error('🚨 ERROR: Error processing call data:', callProcessingError.message);
      console.error('Stack trace:', callProcessingError.stack);
      console.error('Error type:', callProcessingError.constructor.name);
      
      // Try to identify if this is a database-specific error
      const errorMessage = callProcessingError.message || '';
      const isDatabaseError = errorMessage.includes('database') || 
                             errorMessage.includes('connection') ||
                             errorMessage.includes('SQL') ||
                             (callProcessingError.code && 
                              (callProcessingError.code.startsWith('22') || 
                               callProcessingError.code.startsWith('23')));
      
      return new Response(
        JSON.stringify({ 
          success: false, 
          message: "Webhook processing failed",
          error: callProcessingError.message,
          stack: callProcessingError.stack,
          errorType: callProcessingError.constructor.name,
          isDatabaseError: isDatabaseError
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 500, // Change to 500 to clearly indicate server error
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
