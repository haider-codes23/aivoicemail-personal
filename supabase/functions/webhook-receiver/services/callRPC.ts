
import { createSupabaseClient } from "../utils/supabaseClient.ts";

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
