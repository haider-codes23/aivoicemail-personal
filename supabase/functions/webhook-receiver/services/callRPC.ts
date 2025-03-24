
import { createSupabaseClient } from "../utils/supabaseClient.ts";

// Create a call record via RPC
export async function createCallViaRPC(callData: any) {
  const supabaseClient = createSupabaseClient();
  console.log('🔍 DIAGNOSTIC: Creating call record via RPC');
  
  // Log RPC input parameters but exclude large fields for readability
  const logParams = {
    call_id: callData.call_id,
    cheslin_phone_number: callData.cheslin_phone_number,
    from_number: callData.from_number,
    call_length: callData.call_length,
    created_at: callData.created_at,
    reservation_success: callData.reservation_success
  };
  
  console.log('📊 DATA: RPC input parameters:', JSON.stringify(logParams));
  
  try {
    // First, check if the RPC function exists
    try {
      const { data: functions, error: funcError } = await supabaseClient.rpc(
        'list_database_functions',
        {}
      ).select('name');
      
      if (funcError) {
        console.warn('⚠️ WARNING: Could not verify RPC function existence:', funcError.message);
        console.warn('⚠️ WARNING: Raw error object:', JSON.stringify(funcError));
      } else {
        console.log('📊 DATA: Available database functions:', JSON.stringify(functions));
        const rpcExists = functions && functions.some((f: any) => f.name === 'insert_call_directly');
        if (!rpcExists) {
          console.error('🚨 ERROR: RPC function "insert_call_directly" not found in database');
          throw new Error('RPC function not found');
        }
      }
    } catch (checkError) {
      console.warn('⚠️ WARNING: Error checking RPC function existence:', checkError.message);
      // Continue even if check fails, the actual RPC call will fail if the function doesn't exist
    }
    
    // Create the params object for the RPC call
    const rpcParams = {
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
    };
    
    console.log('📊 DATA: RPC params (excluding large fields):', JSON.stringify({
      ...rpcParams,
      p_transcript: rpcParams.p_transcript ? `[${rpcParams.p_transcript.length} chars]` : null,
      p_summary: rpcParams.p_summary ? `[${rpcParams.p_summary.length} chars]` : null
    }));
    
    // Call the RPC function with explicit authentication
    const { data, error } = await supabaseClient.rpc(
      'insert_call_directly',
      rpcParams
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
