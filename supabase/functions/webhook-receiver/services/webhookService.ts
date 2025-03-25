
import { createSupabaseClient } from "../utils/supabaseClient.ts";

// Store the raw webhook call data in the database
export async function storeWebhookCall(webhookData: any) {
  console.log('🔍 DIAGNOSTIC: Storing webhook data in webhook_calls table');
  let supabaseClient;
  
  try {
    // Try to create the client
    try {
      supabaseClient = createSupabaseClient();
      console.log('✅ SUCCESS: Supabase client created');
    } catch (clientError) {
      console.error('🚨 CRITICAL ERROR: Failed to create Supabase client:', clientError.message);
      console.error('Stack trace:', clientError.stack);
      throw new Error(`Failed to create Supabase client: ${clientError.message}`);
    }
    
    // First, let's verify we can connect to the database by testing a simple query
    try {
      console.log('🔍 DIAGNOSTIC: Testing database connection with simple query');
      const { data: testData, error: testError } = await supabaseClient
        .from('webhook_calls')
        .select('id')
        .limit(1);
      
      if (testError) {
        console.error('🚨 ERROR: Database connectivity test failed:', testError.message);
        console.error('🚨 ERROR: Error details:', testError.code, testError.details);
        console.error('🚨 ERROR: Raw error object:', JSON.stringify(testError));
        throw new Error(`Database connection failed: ${testError.message}`);
      }
      
      console.log('✅ SUCCESS: Database connection test successful');
      console.log('📊 DATA: Test query result:', JSON.stringify(testData));
    } catch (testError) {
      console.error('🚨 CRITICAL ERROR: Database connection test threw exception:', testError.message);
      console.error('Stack trace:', testError.stack);
      throw new Error(`Database connection test exception: ${testError.message}`);
    }
    
    // Now proceed with the actual insert
    console.log('🔍 DIAGNOSTIC: Performing insert into webhook_calls table');
    
    // Extra logging to debug insert parameters
    console.log('📊 DATA: Inserting webhook data with keys:', Object.keys(webhookData));
    
    // Ensure the webhook data is properly serialized as JSON
    let insertPayload;
    try {
      // First try to stringify and parse the data to ensure it's JSON-compatible
      const serialized = JSON.stringify({
        call_data: webhookData,
        processed: false
      });
      insertPayload = JSON.parse(serialized);
      console.log('📊 DATA: Successfully serialized webhook data');
    } catch (serializeError) {
      console.error('🚨 ERROR: Failed to serialize webhook data:', serializeError.message);
      // Create a sanitized version with only simple data types
      insertPayload = {
        call_data: { 
          error: "Data could not be serialized",
          keys_present: Object.keys(webhookData),
          sample: JSON.stringify(webhookData).substring(0, 200) + "..."
        },
        processed: false
      };
      console.log('📊 DATA: Using fallback payload due to serialization error');
    }
    
    console.log('📊 DATA: Insert payload (preview):', JSON.stringify(insertPayload).substring(0, 200) + "...");
    
    // Insert and explicitly call .select() to return the inserted row
    // This is crucial because we need the ID for later use
    let result;
    try {
      console.log('🔍 DIAGNOSTIC: Running INSERT with explicit .single() call');
      result = await supabaseClient
        .from('webhook_calls')
        .insert(insertPayload)
        .select()
        .single();
        
      console.log('🔍 DIAGNOSTIC: Insert completed with result:', JSON.stringify(result));
      
      if (result.error) {
        console.error('🚨 ERROR: Failed to store webhook data:', result.error.message);
        console.error('🚨 ERROR: Error details:', result.error.code, result.error.details);
        console.error('🚨 ERROR: Raw error object:', JSON.stringify(result.error));
        throw result.error;
      }
      
      // Check if data is present in response
      if (!result.data) {
        console.error('🚨 ERROR: No data returned after insert. Result:', JSON.stringify(result));
        throw new Error('Insert did not return expected data');
      }
      
      console.log('✅ SUCCESS: Webhook data stored with ID:', result.data.id);
      return result.data;
      
    } catch (insertError) {
      console.error('🚨 ERROR: Insert operation threw exception:', insertError.message);
      console.error('🚨 ERROR: Insert request result:', JSON.stringify(result || 'No result'));
      console.error('Stack trace:', insertError.stack);
      
      // Try fallback approach - insert without select and then fetch
      try {
        console.log('🔍 DIAGNOSTIC: Attempting fallback insert without .select()');
        
        // First insert the data
        const { error: insertErr } = await supabaseClient
          .from('webhook_calls')
          .insert(insertPayload);
          
        if (insertErr) {
          console.error('🚨 ERROR: Fallback insert failed:', insertErr.message);
          throw insertErr;
        }
        
        // Then use a separate query to get the latest record
        const { data: latestRecord, error: fetchErr } = await supabaseClient
          .from('webhook_calls')
          .select('*')
          .order('received_at', { ascending: false })
          .limit(1)
          .single();
          
        if (fetchErr) {
          console.error('🚨 ERROR: Failed to fetch latest record:', fetchErr.message);
          throw fetchErr;
        }
        
        if (!latestRecord) {
          console.error('🚨 ERROR: No record found after fallback insert');
          throw new Error('Fallback insert did not return expected data');
        }
        
        console.log('✅ SUCCESS: Webhook data stored with fallback method, ID:', latestRecord.id);
        return latestRecord;
      } catch (fallbackError) {
        console.error('🚨 CRITICAL ERROR: Fallback insert also failed:', fallbackError.message);
        console.error('Stack trace:', fallbackError.stack);
        throw fallbackError;
      }
    }
    
  } catch (error) {
    console.error('🚨 CRITICAL ERROR: Exception in storeWebhookCall:', error.message);
    console.error('Stack trace:', error.stack);
    throw error;
  }
}

// Update webhook call as processed
export async function markWebhookAsProcessed(webhookId: string) {
  let supabaseClient;
  
  try {
    supabaseClient = createSupabaseClient();
    console.log(`🔍 DIAGNOSTIC: Supabase client created for marking webhook ${webhookId} as processed`);
  } catch (clientError) {
    console.error('🚨 CRITICAL ERROR: Failed to create Supabase client in markWebhookAsProcessed:', clientError.message);
    throw clientError;
  }
  
  console.log(`🔍 DIAGNOSTIC: Marking webhook ${webhookId} as processed`);
  
  try {
    const { data, error } = await supabaseClient
      .from('webhook_calls')
      .update({ processed: true })
      .eq('id', webhookId)
      .select();

    if (error) {
      console.error(`🚨 ERROR: Failed to mark webhook ${webhookId} as processed:`, error.message);
      console.error('🚨 ERROR: Error details:', error.code, error.details);
      console.error('🚨 ERROR: Raw error object:', JSON.stringify(error));
      throw error;
    }

    console.log(`✅ SUCCESS: Webhook ${webhookId} marked as processed, result:`, JSON.stringify(data));
    return data;
  } catch (error) {
    console.error('🚨 CRITICAL ERROR: Exception in markWebhookAsProcessed:', error.message);
    console.error('Stack trace:', error.stack);
    throw error;
  }
}
