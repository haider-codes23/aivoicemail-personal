
import { createSupabaseClient } from "../supabaseClient.ts";

// Validate the webhook data schema and structure
export function validateWebhookData(webhookData: any) {
  if (!webhookData) {
    console.error('🚨 ERROR: Webhook data is missing or null');
    return false;
  }

  // Check for required fields
  const requiredFields = ['call_id', 'to', 'from'];
  const missingFields = requiredFields.filter(field => {
    // Special case for call_id which might be in c_id instead
    if (field === 'call_id' && webhookData.c_id) {
      return false;
    }
    return !webhookData[field];
  });

  if (missingFields.length > 0) {
    console.error('🚨 ERROR: Missing required fields in webhook data:', missingFields.join(', '));
    return false;
  }

  return true;
}

// Validate database access permissions
export async function validateDatabaseAccess(supabaseClient: any) {
  try {
    console.log('🔍 DIAGNOSTIC: Validating database access permissions...');
    
    // Try a simple read operation to validate read permissions
    const { data: readData, error: readError } = await supabaseClient
      .from('webhook_calls')
      .select('id')
      .limit(1);
      
    if (readError) {
      console.error('🚨 ERROR: Read permission check failed:', readError.message);
      return false;
    }
    
    // Test insertion capability to validate write permissions
    const testPayload = {
      call_data: { test: true, timestamp: new Date().toISOString() },
      processed: false
    };
    
    console.log('🔍 DIAGNOSTIC: Testing database insertion capability...');
    console.log('🔍 DIAGNOSTIC: Test payload:', JSON.stringify(testPayload));
    
    const { data: writeData, error: writeError } = await supabaseClient
      .from('webhook_calls')
      .insert(testPayload)
      .select('*');
      
    if (writeError) {
      console.error('🚨 ERROR: Write permission check failed:', writeError.message);
      return false;
    }
    
    if (!writeData) {
      console.warn('⚠️ WARNING: Test record appears to have been inserted but no data returned');
    }
    
    console.log('✅ SUCCESS: Database access validation passed');
    return true;
  } catch (error) {
    console.error('🚨 ERROR: Database access validation failed:', error.message);
    return false;
  }
}
