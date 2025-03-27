
import { createSupabaseClient } from "../utils/supabaseClient.ts";
import { normalizeWebhookResponse } from "../utils/webhookParser.ts";

// Update webhook call as processed with improved error handling
export async function markWebhookAsProcessed(webhookId: string) {
  console.log(`🔍 DIAGNOSTIC: Marking webhook ${webhookId} as processed`);
  console.log('🔍 TIMESTAMP:', new Date().toISOString());
  
  const supabaseClient = createSupabaseClient();
  
  try {
    console.log(`🔍 DIAGNOSTIC: Executing UPDATE on webhook_calls for ID ${webhookId}`);
    const { data, error, status, statusText } = await supabaseClient
      .from('webhook_calls')
      .update({ processed: true })
      .eq('id', webhookId)
      .select();

    // Log response metadata
    console.log('🔍 RESPONSE STATUS:', status);
    console.log('🔍 RESPONSE STATUS TEXT:', statusText);
    console.log('🔍 RESPONSE DATA TYPE:', data ? typeof data : 'null');

    if (error) {
      console.error(`🚨 ERROR: Failed to mark webhook ${webhookId} as processed:`, error.message);
      console.error('🔬 ERROR DETAILS:', JSON.stringify(error));
      throw error;
    }

    // Handle case where update succeeds but no data is returned
    if (!data || data.length === 0) {
      console.log(`⚠️ WARNING: Update succeeded for webhook ${webhookId} but returned no data`);
      
      // Try to verify the update worked
      const { data: verifyData, error: verifyError } = await supabaseClient
        .from('webhook_calls')
        .select('processed')
        .eq('id', webhookId)
        .single();
        
      if (verifyError) {
        console.warn(`⚠️ WARNING: Could not verify update for webhook ${webhookId}:`, verifyError.message);
      } else if (verifyData) {
        console.log(`✅ VERIFICATION: Webhook ${webhookId} processed status is now:`, verifyData.processed);
      }
      
      return { id: webhookId, processed: true };
    }

    console.log(`✅ SUCCESS: Webhook ${webhookId} marked as processed`);
    return normalizeWebhookResponse(data);
  } catch (error) {
    console.error('🚨 ERROR: Exception in markWebhookAsProcessed:', error.message);
    console.error('Stack trace:', error.stack);
    throw error;
  }
}
