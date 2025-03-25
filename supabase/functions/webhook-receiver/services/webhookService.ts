
import { createSupabaseClient, testDatabaseConnection } from "../utils/supabaseClient.ts";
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
    console.error('🔬 SERIALIZATION ERROR TYPE:', error.constructor.name);
    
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
  console.log('🔍 DIAGNOSTIC [storeWebhookCall]: Starting webhook data storage process');
  console.log('🔍 TIMESTAMP:', new Date().toISOString());
  
  try {
    // First test database connectivity to isolate connection issues
    console.log('🔍 DIAGNOSTIC: Testing database connectivity before webhook storage...');
    const connectionTest = await testDatabaseConnection();
    
    if (!connectionTest.success) {
      console.error('🚨 CRITICAL ERROR: Database connectivity test failed before webhook storage');
      throw new Error(`Database connection failed: ${connectionTest.error}`);
    }
    
    console.log('✅ SUCCESS: Database connectivity verified, proceeding with webhook storage');
    
    const supabaseClient = createSupabaseClient();
    console.log('🔍 DIAGNOSTIC: Supabase client obtained, preparing to insert webhook data');
    
    // Prepare data for insertion with logging
    const payload = serializeWebhookData(webhookData);
    console.log('🔍 DIAGNOSTIC: Insert payload prepared, keys:', Object.keys(payload));
    console.log('🔍 DIAGNOSTIC: Payload processed status:', payload.processed);
    console.log('🔍 DIAGNOSTIC: Payload call_data keys:', Object.keys(payload.call_data));
    
    // ENHANCED: Log the exact time of database operation for timing analysis
    console.log('🔍 OPERATION TIMESTAMP [pre-insert]:', new Date().toISOString());
    
    // Single operation with proper error handling and detailed diagnostics
    console.log('🔍 DIAGNOSTIC: Executing INSERT into webhook_calls table...');
    const { data, error, status, statusText, count } = await supabaseClient
      .from('webhook_calls')
      .insert(payload)
      .select('*');
    
    // Log all response metadata for debugging
    console.log('🔍 OPERATION TIMESTAMP [post-insert]:', new Date().toISOString());
    console.log('🔍 RESPONSE STATUS:', status);
    console.log('🔍 RESPONSE STATUS TEXT:', statusText);
    console.log('🔍 RESPONSE COUNT:', count);
    console.log('🔍 RESPONSE DATA TYPE:', data ? typeof data : 'null');
    console.log('🔍 RESPONSE DATA STRUCTURE:', data ? (Array.isArray(data) ? 'Array' : 'Object') : 'null');
    
    if (error) {
      console.error('🚨 ERROR: Failed to store webhook data:', error.message);
      console.error('🔬 ERROR DETAILS:', JSON.stringify(error));
      console.error('🔬 ERROR CODE:', error.code);
      console.error('🔬 ERROR HINT:', error.hint || 'No hint provided');
      console.error('🔬 ERROR DETAILS:', error.details || 'No details provided');
      throw error;
    }
    
    console.log('🔍 DIAGNOSTIC: Insert completed without error, checking returned data');
    
    // Handle case where insert succeeds but no data is returned
    if (!data || data.length === 0) {
      console.log('⚠️ WARNING: Insert succeeded but returned no data, fetching manually');
      
      // CRITICAL: It's possible the insert actually succeeded but the SELECT failed
      // Try an alternate approach to get the just-inserted record
      console.log('🔍 DIAGNOSTIC: Attempting alternative retrieval method...');
      
      // Try harder to find the just-inserted record
      const { data: fetchedData, error: fetchError } = await supabaseClient
        .from('webhook_calls')
        .select('*')
        .order('received_at', { ascending: false })
        .limit(5);
      
      if (fetchError) {
        console.error('🚨 ERROR: Failed to fetch the inserted webhook data:', fetchError.message);
        console.error('🔬 FETCH ERROR DETAILS:', JSON.stringify(fetchError));
        throw new Error('Insert may have succeeded but could not retrieve the data');
      }
      
      console.log('🔍 DIAGNOSTIC: Retrieved most recent webhook records, count:', fetchedData?.length || 0);
      
      if (!fetchedData || fetchedData.length === 0) {
        console.error('🚨 ERROR: Could not retrieve any webhook records');
        
        // One last attempt - try a general table count to see if the table exists and has data
        const { count: totalCount, error: countError } = await supabaseClient
          .from('webhook_calls')
          .select('*', { count: 'exact', head: true });
          
        console.log('🔍 DIAGNOSTIC: Total webhook_calls count:', totalCount);
        if (countError) {
          console.error('🔬 COUNT ERROR:', JSON.stringify(countError));
        }
        
        throw new Error('Insert may have succeeded but no data could be found in the table');
      }
      
      console.log('✅ SUCCESS: Retrieved webhook data manually after insert');
      console.log('📊 FETCHED DATA (FIRST RECORD):', JSON.stringify(fetchedData[0]));
      
      // Sort through the fetched records to find one that matches our payload as closely as possible
      // This is a best-effort approach when we can't get the exact record
      const matchingRecord = fetchedData.find(record => {
        // Try to match based on call_data content if possible
        if (record.call_data && webhookData.call_id) {
          return record.call_data.call_id === webhookData.call_id;
        }
        return false;
      });
      
      if (matchingRecord) {
        console.log('✅ SUCCESS: Found likely matching record based on call_id');
        return normalizeWebhookResponse(matchingRecord);
      }
      
      // If no match found, just use the most recent record as a fallback
      console.log('⚠️ WARNING: No exact match found, using most recent record');
      return normalizeWebhookResponse(fetchedData[0]);
    }
    
    // Normalize the response to handle array or direct object
    const normalizedData = normalizeWebhookResponse(data);
    
    if (!normalizedData) {
      console.error('🚨 ERROR: Insert succeeded but returned invalid data format');
      console.error('🔬 RAW DATA RECEIVED:', JSON.stringify(data));
      throw new Error('Insert returned data in an unexpected format');
    }
    
    console.log('✅ SUCCESS: Webhook data stored with ID:', normalizedData.id);
    console.log('📊 STORED WEBHOOK:', JSON.stringify({
      id: normalizedData.id,
      received_at: normalizedData.received_at,
      processed: normalizedData.processed
    }));
    
    return normalizedData;
  } catch (error) {
    console.error('🚨 CRITICAL ERROR: Exception in storeWebhookCall:', error.message);
    console.error('Stack trace:', error.stack);
    console.error('Error type:', error.constructor.name);
    
    // Additional diagnostics for specific error types
    if (error.response) {
      console.error('🔬 ERROR RESPONSE:', JSON.stringify(error.response));
    }
    
    throw error;
  }
}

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
