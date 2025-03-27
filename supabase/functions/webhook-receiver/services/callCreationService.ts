
import { createCallViaRPC } from "./callRPC.ts";
import { createCallDirectly } from "./callDirectInsert.ts";
import { createSupabaseClient } from "../utils/supabaseClient.ts";

/**
 * Create a call record with proper fallback strategy and enhanced diagnostics
 */
export async function createCallRecord(callData: any) {
  console.log('🔍 DIAGNOSTIC: Creating call record...');
  let callRecord = null;
  
  // First attempt: RPC with improved error capture
  try {
    console.log('🔍 DIAGNOSTIC: Attempting to create call record via RPC...');
    console.log('📊 RPC ATTEMPT TIME:', new Date().toISOString());
    
    callRecord = await createCallViaRPC(callData);
    
    console.log('📊 RPC RESULT:', callRecord ? 'Success' : 'Failed without exception');
    
    if (callRecord) {
      console.log('✅ SUCCESS: Call record created via RPC with ID:', callRecord.id);
    } else {
      console.warn('⚠️ WARNING: RPC call returned no result, falling back to direct insert');
    }
  } catch (rpcError) {
    // Enhanced error logging
    console.error('🚨 ERROR: RPC call failed:', rpcError.message);
    console.error('🔬 RPC ERROR TYPE:', rpcError.constructor.name);
    console.error('🔬 RPC ERROR STACK:', rpcError.stack);
    
    if (rpcError.response) {
      console.error('🔬 RPC ERROR RESPONSE:', JSON.stringify(rpcError.response));
    }
    
    console.warn('⚠️ WARNING: Falling back to direct insertion');
  }
  
  // Second attempt: Direct insertion with improved error diagnostics
  if (!callRecord) {
    try {
      console.log('🔍 DIAGNOSTIC: Attempting direct insertion into calls table...');
      console.log('📊 DIRECT INSERT ATTEMPT TIME:', new Date().toISOString());
      
      callRecord = await createCallDirectly(callData);
      
      console.log('📊 DIRECT INSERT RESULT:', callRecord ? 'Success' : 'Failed without exception');
      
      if (callRecord) {
        console.log('✅ SUCCESS: Call record created via direct insertion with ID:', callRecord.id);
      } else {
        console.error('🚨 ERROR: Direct insert returned no result but didn\'t throw');
        throw new Error('Direct insert returned no result');
      }
    } catch (directError) {
      console.error('🚨 ERROR: Direct insert failed:', directError.message);
      console.error('🔬 DIRECT INSERT ERROR TYPE:', directError.constructor.name);
      console.error('🔬 DIRECT INSERT ERROR STACK:', directError.stack);
      
      if (directError.response) {
        console.error('🔬 DIRECT INSERT ERROR RESPONSE:', JSON.stringify(directError.response));
      }
      
      throw new Error(`Call record creation failed: ${directError.message}`);
    }
  }

  // Final verification with additional checks
  if (!callRecord) {
    console.error('🚨 ERROR: Call record creation failed without exception');
    throw new Error('Failed to create call record');
  }

  // Log successful record creation with details
  console.log('📊 CREATED CALL RECORD:', JSON.stringify({
    id: callRecord.id,
    call_id: callRecord.call_id,
    created_at: callRecord.created_at,
    success: true
  }));
  
  return callRecord;
}

/**
 * Verify that a call record exists in the database
 */
export async function verifyCallRecord(callRecordId: string): Promise<boolean> {
  console.log('🔍 DIAGNOSTIC: Verifying call record exists in database...');
  const supabase = createSupabaseClient();
  
  const { data: verifyData, error: verifyError } = await supabase
    .from('calls')
    .select('id')
    .eq('id', callRecordId)
    .single();
    
  if (verifyError || !verifyData) {
    console.error('🚨 ERROR: Call record verification failed - record not found in database');
    console.error('🔬 VERIFICATION ERROR:', verifyError ? verifyError.message : 'No data returned');
    return false;
  }
  
  console.log('✅ SUCCESS: Call record verified in database');
  return true;
}
