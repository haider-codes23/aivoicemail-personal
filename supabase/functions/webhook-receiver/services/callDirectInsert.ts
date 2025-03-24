
import { createSupabaseClient } from "../utils/supabaseClient.ts";

// Create a call record via direct insert
export async function createCallDirectly(callData: any) {
  const supabaseClient = createSupabaseClient();
  console.log('🔍 DIAGNOSTIC: Creating call record via direct insert');
  
  // Log insert parameters but exclude large fields
  const logParams = {
    call_id: callData.call_id,
    cheslin_phone_number: callData.cheslin_phone_number,
    from_number: callData.from_number,
    call_length: callData.call_length,
    created_at: callData.created_at,
    reservation_success: callData.reservation_success
  };
  
  console.log('📊 DATA: Direct insert parameters:', JSON.stringify(logParams));
  console.log('📊 DATA: Insert payload preview:', JSON.stringify({
    ...logParams,
    transcript_length: callData.transcript?.length || 0,
    summary_length: callData.summary?.length || 0,
    has_variables: !!callData.variables,
    has_metadata: !!callData.metadata
  }));
  
  try {
    // First, check if the calls table exists
    try {
      const { error: testError } = await supabaseClient
        .from('calls')
        .select('id')
        .limit(1);
        
      if (testError) {
        console.error('🚨 ERROR: Table access test failed:', testError.message);
        console.error('🚨 ERROR: Error details:', testError.code, testError.details);
        console.error('🚨 ERROR: Raw error object:', JSON.stringify(testError));
      } else {
        console.log('✅ SUCCESS: Table access test successful');
      }
    } catch (testError) {
      console.warn('⚠️ WARNING: Error testing table access:', testError.message);
      // Continue anyway, the actual insert will fail if there's a real issue
    }
    
    // Build insert payload, ensuring that the created_at field is properly formatted
    const insertPayload = {
      call_id: callData.call_id,
      cheslin_phone_number: callData.cheslin_phone_number,
      from_number: callData.from_number,
      call_length: callData.call_length,
      created_at: callData.created_at,
      transcript: callData.transcript,
      summary: callData.summary,
      reservation_success: callData.reservation_success,
      variables: callData.variables,
      metadata: callData.metadata
    };
    
    // Extra validation for created_at to ensure it's a valid date
    if (insertPayload.created_at && typeof insertPayload.created_at === 'string') {
      try {
        // Verify it's a valid date string
        new Date(insertPayload.created_at);
      } catch (dateError) {
        console.warn('⚠️ WARNING: Invalid date in created_at, using current time');
        insertPayload.created_at = new Date().toISOString();
      }
    }
    
    // Check if variables and metadata are properly JSON serializable
    try {
      // Sanitize variables if needed
      if (insertPayload.variables && typeof insertPayload.variables !== 'object') {
        console.log('🔍 DIAGNOSTIC: Converting variables to proper JSON format');
        try {
          insertPayload.variables = typeof insertPayload.variables === 'string' 
            ? JSON.parse(insertPayload.variables) 
            : { value: String(insertPayload.variables) };
        } catch (e) {
          console.warn('⚠️ WARNING: Failed to parse variables, setting to empty object');
          insertPayload.variables = {};
        }
      }
      
      // Sanitize metadata if needed
      if (insertPayload.metadata && typeof insertPayload.metadata !== 'object') {
        console.log('🔍 DIAGNOSTIC: Converting metadata to proper JSON format');
        try {
          insertPayload.metadata = typeof insertPayload.metadata === 'string' 
            ? JSON.parse(insertPayload.metadata) 
            : { value: String(insertPayload.metadata) };
        } catch (e) {
          console.warn('⚠️ WARNING: Failed to parse metadata, setting to empty object');
          insertPayload.metadata = {};
        }
      }
      
      // Verify entire payload is serializable
      JSON.stringify(insertPayload);
      console.log('✅ SUCCESS: Insert payload is JSON serializable');
    } catch (serializeError) {
      console.error('🚨 ERROR: Insert payload not JSON serializable:', serializeError.message);
      throw new Error(`Cannot serialize insert payload: ${serializeError.message}`);
    }
    
    console.log('📊 DATA: Final insert payload (excluding large fields):', JSON.stringify({
      ...insertPayload,
      transcript: insertPayload.transcript ? `[${insertPayload.transcript.length} chars]` : null,
      summary: insertPayload.summary ? `[${insertPayload.summary.length} chars]` : null
    }));
    
    // Attempt the insert with explicit authentication headers
    const { data, error } = await supabaseClient
      .from('calls')
      .insert(insertPayload)
      .select()
      .single();
      
    if (error) {
      console.error('🚨 ERROR: Direct insert failed:', error.message);
      console.error('🚨 ERROR: Error details:', error.code, error.details);
      console.error('🚨 ERROR: Error hint:', error.hint || 'No hint available');
      console.error('🚨 ERROR: Raw error object:', JSON.stringify(error));
      throw error;
    }
    
    console.log('✅ SUCCESS: Call record created via direct insert with ID:', data?.id);
    return data;
  } catch (error) {
    console.error('🚨 CRITICAL ERROR: Exception in createCallDirectly:', error.message);
    console.error('Stack trace:', error.stack);
    throw error;
  }
}
