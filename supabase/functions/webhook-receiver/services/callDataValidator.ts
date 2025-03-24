
import { createSupabaseClient } from "../utils/supabaseClient.ts";

// Validate call data and ensure required fields are present
export function validateCallData(callData: any): boolean {
  console.log('🔍 DIAGNOSTIC: Validating call data');
  
  try {
    // Ensure call_id is present
    if (!callData.call_id) {
      console.error('🚨 ERROR: Missing required field: call_id');
      return false;
    }
    
    // Ensure at least one of cheslin_phone_number or from_number
    if (!callData.cheslin_phone_number && !callData.from_number) {
      console.error('🚨 ERROR: Missing required fields: cheslin_phone_number or from_number');
      return false;
    }
    
    console.log('✅ SUCCESS: Call data validation passed');
    return true;
  } catch (error) {
    console.error('🚨 ERROR: Exception validating call data:', error);
    return false;
  }
}

// Log call data for debugging
export function logCallData(callData: any) {
  try {
    const callDataSummary = {
      call_id: callData.call_id,
      cheslin_phone_number: callData.cheslin_phone_number,
      from_number: callData.from_number,
      call_length: callData.call_length,
      created_at: callData.created_at,
      reservation_success: callData.reservation_success,
    };
    
    console.log('📊 DATA: Call data summary:', JSON.stringify(callDataSummary));
    
    if (callData.variables) {
      console.log('📊 DATA: Variables keys:', Object.keys(callData.variables));
    }
    
    if (callData.metadata) {
      console.log('📊 DATA: Metadata keys:', Object.keys(callData.metadata));
    }
  } catch (error) {
    console.error('⚠️ WARNING: Error logging call data:', error.message);
  }
}
