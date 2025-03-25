
import { createSupabaseClient } from "../utils/supabaseClient.ts";
import { normalizeWebhookResponse } from "../utils/webhookParser.ts";

// Safely serialize webhook data for storage
function serializeWebhookData(webhookData: any) {
  try {
    // Test serialization to ensure it's JSON-compatible
    JSON.stringify(webhookData);
    return {
      call_data: webhookData,
      processed: false
    };
  } catch (error) {
    console.error('🚨 ERROR: Failed to serialize webhook data:', error.message);
    // Return a sanitized version with basic information
    return {
      call_data: { 
        error: "Data could not be serialized",
        keys_present: Object.keys(webhookData),
        sample: JSON.stringify(webhookData).substring(0, 200) + "..."
      },
      processed: false
    };
  }
}

// Store the webhook call data in the database with improved error handling
export async function storeWebhookCall(webhookData: any) {
  console.log('🔍 DIAGNOSTIC: Storing webhook data in webhook_calls table');
  const supabaseClient = createSupabaseClient();
  
  try {
    // First verify connection with a simple query
    const { error: testError } = await supabaseClient
      .from('webhook_calls')
      .select('id')
      .limit(1);
    
    if (testError) {
      console.error('🚨 ERROR: Database connectivity test failed:', testError.message);
      throw new Error(`Database connection failed: ${testError.message}`);
    }
    
    // Prepare data for insertion
    const payload = serializeWebhookData(webhookData);
    console.log('🔍 DIAGNOSTIC: Insert payload prepared');
    
    // Single operation with proper error handling
    const { data, error } = await supabaseClient
      .from('webhook_calls')
      .insert(payload)
      .select('*');
    
    if (error) {
      console.error('🚨 ERROR: Failed to store webhook data:', error.message);
      throw error;
    }
    
    // Handle case where insert succeeds but no data is returned
    if (!data || data.length === 0) {
      console.log('⚠️ WARNING: Insert succeeded but returned no data, fetching manually');
      
      // Get the most recently inserted record as a fallback
      const { data: fetchedData, error: fetchError } = await supabaseClient
        .from('webhook_calls')
        .select('*')
        .order('received_at', { ascending: false })
        .limit(1);
      
      if (fetchError) {
        console.error('🚨 ERROR: Failed to fetch the inserted webhook data:', fetchError.message);
        throw new Error('Insert succeeded but could not retrieve the data');
      }
      
      if (!fetchedData || fetchedData.length === 0) {
        console.error('🚨 ERROR: Could not retrieve the inserted webhook data');
        throw new Error('Insert succeeded but no data could be found');
      }
      
      console.log('✅ SUCCESS: Retrieved webhook data manually after insert');
      return normalizeWebhookResponse(fetchedData);
    }
    
    // Normalize the response to handle array or direct object
    const normalizedData = normalizeWebhookResponse(data);
    
    if (!normalizedData) {
      console.error('🚨 ERROR: Insert succeeded but returned invalid data format');
      throw new Error('Insert returned data in an unexpected format');
    }
    
    console.log('✅ SUCCESS: Webhook data stored with ID:', normalizedData.id);
    return normalizedData;
  } catch (error) {
    console.error('🚨 CRITICAL ERROR: Exception in storeWebhookCall:', error.message);
    console.error('Stack trace:', error.stack);
    throw error;
  }
}

// Update webhook call as processed with improved error handling
export async function markWebhookAsProcessed(webhookId: string) {
  console.log(`🔍 DIAGNOSTIC: Marking webhook ${webhookId} as processed`);
  const supabaseClient = createSupabaseClient();
  
  try {
    const { data, error } = await supabaseClient
      .from('webhook_calls')
      .update({ processed: true })
      .eq('id', webhookId)
      .select();

    if (error) {
      console.error(`🚨 ERROR: Failed to mark webhook ${webhookId} as processed:`, error.message);
      throw error;
    }

    // Handle case where update succeeds but no data is returned
    if (!data || data.length === 0) {
      console.log(`⚠️ WARNING: Update succeeded for webhook ${webhookId} but returned no data`);
      return { id: webhookId, processed: true };
    }

    console.log(`✅ SUCCESS: Webhook ${webhookId} marked as processed`);
    return normalizeWebhookResponse(data);
  } catch (error) {
    console.error('🚨 ERROR: Exception in markWebhookAsProcessed:', error.message);
    throw error;
  }
}
