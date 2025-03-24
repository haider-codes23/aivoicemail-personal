
import { createSupabaseClient } from "../utils/supabaseClient.ts";

// Store the raw webhook call data in the database
export async function storeWebhookCall(webhookData: any) {
  const supabaseClient = createSupabaseClient();
  console.log('🔍 DIAGNOSTIC: Storing webhook data in webhook_calls table');
  
  try {
    const { data: webhookCall, error: webhookError } = await supabaseClient
      .from('webhook_calls')
      .insert({
        call_data: webhookData,
        processed: false
      })
      .select()
      .single();

    if (webhookError) {
      console.error('🚨 ERROR: Failed to store webhook data:', webhookError.message);
      console.error('🚨 ERROR: Error details:', webhookError.code, webhookError.details);
      throw webhookError;
    }

    console.log('✅ SUCCESS: Webhook data stored with ID:', webhookCall.id);
    return webhookCall;
  } catch (error) {
    console.error('🚨 CRITICAL ERROR: Exception in storeWebhookCall:', error.message);
    console.error('Stack trace:', error.stack);
    throw error;
  }
}

// Update webhook call as processed
export async function markWebhookAsProcessed(webhookId: string) {
  const supabaseClient = createSupabaseClient();
  console.log(`🔍 DIAGNOSTIC: Marking webhook ${webhookId} as processed`);
  
  try {
    const { error } = await supabaseClient
      .from('webhook_calls')
      .update({ processed: true })
      .eq('id', webhookId);

    if (error) {
      console.error(`🚨 ERROR: Failed to mark webhook ${webhookId} as processed:`, error.message);
      console.error('🚨 ERROR: Error details:', error.code, error.details);
      throw error;
    }

    console.log(`✅ SUCCESS: Webhook ${webhookId} marked as processed`);
  } catch (error) {
    console.error('🚨 CRITICAL ERROR: Exception in markWebhookAsProcessed:', error.message);
    console.error('Stack trace:', error.stack);
    throw error;
  }
}

// Create a call record via RPC
export async function createCallViaRPC(callData: any) {
  const supabaseClient = createSupabaseClient();
  console.log('🔍 DIAGNOSTIC: Creating call record via RPC');
  console.log('📊 DATA: RPC input parameters:', JSON.stringify({
    call_id: callData.call_id,
    cheslin_phone_number: callData.cheslin_phone_number,
    from_number: callData.from_number,
    call_length: callData.call_length,
    created_at: callData.created_at,
    // Excluding large fields
  }));
  
  try {
    const { data, error } = await supabaseClient.rpc(
      'insert_call_directly',
      {
        p_call_id: callData.call_id,
        p_cheslin_phone_number: callData.cheslin_phone_number,
        p_from_number: callData.from_number,
        p_call_length: callData.call_length,
        p_created_at: callData.created_at,
        p_transcript: callData.transcript,
        p_summary: callData.summary,
        p_reservation_success: callData.reservation_success,
        p_variables: callData.variables,
        p_metadata: callData.metadata
      }
    );
    
    if (error) {
      console.error('🚨 ERROR: RPC insertion failed:', error.message);
      console.error('🚨 ERROR: RPC error details:', error.code, error.details);
      console.error('🚨 ERROR: RPC error hint:', error.hint || 'No hint available');
      console.error('🚨 ERROR: Full error object:', JSON.stringify(error));
      throw error;
    }
    
    console.log('✅ SUCCESS: Call record created via RPC with result:', JSON.stringify(data));
    return data;
  } catch (error) {
    console.error('🚨 CRITICAL ERROR: Exception in createCallViaRPC:', error.message);
    console.error('Stack trace:', error.stack);
    throw error;
  }
}

// Create a call record via direct insertion
export async function createCallDirectly(callData: any) {
  const supabaseClient = createSupabaseClient();
  console.log('🔍 DIAGNOSTIC: Creating call record via direct insertion');
  console.log('📊 DATA: Direct insertion parameters:', JSON.stringify({
    call_id: callData.call_id,
    cheslin_phone_number: callData.cheslin_phone_number,
    from_number: callData.from_number,
    call_length: callData.call_length,
    created_at: callData.created_at,
    // Excluding large fields
  }));
  
  try {
    // Check if the record already exists
    console.log('🔍 DIAGNOSTIC: Checking if call record already exists');
    const { data: existingRecord, error: checkError } = await supabaseClient
      .from('calls')
      .select('id')
      .eq('call_id', callData.call_id)
      .maybeSingle();
      
    if (checkError) {
      console.error('🚨 ERROR: Error checking for existing call record:', checkError.message);
      console.error('🚨 ERROR: Check error details:', checkError.code, checkError.details);
    }
    
    if (existingRecord) {
      console.warn(`⚠️ WARNING: Call record with call_id ${callData.call_id} already exists, skipping insertion`);
      return existingRecord;
    }
    
    // Proceed with insertion if no record exists
    console.log('🔍 DIAGNOSTIC: No existing record found, proceeding with insertion');
    
    // Log the schema of the calls table to debug column mismatches
    console.log('🔍 DIAGNOSTIC: Attempting to fetch calls table schema');
    try {
      const { data: tableInfo, error: tableError } = await supabaseClient
        .from('calls')
        .select('*')
        .limit(1);
        
      if (tableError) {
        console.error('🚨 ERROR: Could not fetch table schema:', tableError.message);
      } else {
        console.log('📊 DATA: Calls table schema keys:', tableInfo.length > 0 ? Object.keys(tableInfo[0]) : 'No records found');
      }
    } catch (schemaError) {
      console.error('⚠️ WARNING: Error fetching table schema:', schemaError.message);
    }
    
    // Ensure all required fields are present with strong fallbacks
    if (!callData.call_id) {
      callData.call_id = `generated-${Date.now()}`;
      console.warn('⚠️ WARNING: Generated a call_id as it was missing:', callData.call_id);
    }
    
    if (!callData.cheslin_phone_number) {
      // Try to use 'to' if present in other places
      callData.cheslin_phone_number = callData.to || 
                                      callData.variables?.to || 
                                      callData.metadata?.to || 
                                      'unknown';
      console.warn('⚠️ WARNING: Using fallback for cheslin_phone_number:', callData.cheslin_phone_number);
    }
    
    if (!callData.from_number) {
      // Try to use 'from' if present in other places
      callData.from_number = callData.from || 
                             callData.variables?.from || 
                             callData.metadata?.from || 
                             'unknown';
      console.warn('⚠️ WARNING: Using fallback for from_number:', callData.from_number);
    }
    
    // Prepare insertion data with explicit defaults for all fields
    const insertData = {
      call_id: callData.call_id,
      cheslin_phone_number: callData.cheslin_phone_number,
      from_number: callData.from_number,
      call_length: callData.call_length || 0,
      created_at: callData.created_at || new Date().toISOString(),
      transcript: callData.transcript || '',
      summary: callData.summary || '',
      reservation_success: typeof callData.reservation_success === 'boolean' ? callData.reservation_success : false,
      variables: callData.variables || {},
      metadata: callData.metadata || {}
    };
    
    console.log('📊 DATA: Final insert data:', JSON.stringify(insertData));
    
    const { data, error } = await supabaseClient
      .from('calls')
      .insert(insertData)
      .select();
    
    if (error) {
      console.error('🚨 ERROR: Direct insert failed:', error.message);
      console.error('🚨 ERROR: Insert error details:', error.code, error.details);
      console.error('🚨 ERROR: Insert error hint:', error.hint || 'No hint available');
      console.error('🚨 ERROR: Full error object:', JSON.stringify(error));
      
      // If it's a constraint violation, try updating instead
      if (error.code === '23505') { // Unique violation
        console.warn('⚠️ WARNING: Unique constraint violation. Attempting update instead.');
        
        try {
          // Try an upsert approach by updating the existing record
          const { data: updateData, error: updateError } = await supabaseClient
            .from('calls')
            .update(insertData)
            .eq('call_id', insertData.call_id)
            .select();
            
          if (updateError) {
            console.error('🚨 ERROR: Update after constraint violation failed:', updateError.message);
            throw updateError;
          }
          
          console.log('✅ SUCCESS: Call record updated after constraint violation:', JSON.stringify(updateData));
          return updateData;
        } catch (updateError) {
          console.error('🚨 ERROR: Failed to update after constraint violation:', updateError);
          throw updateError;
        }
      }
      
      throw error;
    }
    
    console.log('✅ SUCCESS: Call record created via direct insert:', JSON.stringify(data));
    return data;
  } catch (error) {
    console.error('🚨 CRITICAL ERROR: Exception in createCallDirectly:', error.message);
    console.error('Stack trace:', error.stack);
    throw error;
  }
}
