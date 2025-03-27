
import { createSupabaseClient } from "../utils/supabaseClient.ts";

// Validate call data and ensure required fields are present
export function validateCallData(callData: any): boolean {
  console.log('🔍 DIAGNOSTIC: Validating call data');
  
  try {
    // Deep logging of call data structure for debugging
    console.log('🔍 DIAGNOSTIC: Structure of call data to validate:', {
      has_call_id: !!callData.call_id,
      call_id_value: callData.call_id,
      has_cheslin_number: !!callData.cheslin_phone_number,
      cheslin_number_value: callData.cheslin_phone_number,
      has_from_number: !!callData.from_number,
      from_number_value: callData.from_number,
      has_created_at: !!callData.created_at,
      created_at_value: callData.created_at,
      call_length: callData.call_length
    });
    
    // Enhanced validation with improved logging
    if (!callData.call_id) {
      console.error('🚨 ERROR: Missing required field: call_id');
      return false;
    }
    
    // Check phone numbers - at least one must be present
    if (!callData.cheslin_phone_number && !callData.from_number) {
      console.error('🚨 ERROR: Missing required fields: both cheslin_phone_number and from_number are empty');
      return false;
    }
    
    // Validate created_at is a proper date
    if (!callData.created_at) {
      console.error('🚨 ERROR: Missing required field: created_at');
      return false;
    }
    
    try {
      // Verify it's a valid date string by attempting to parse it
      new Date(callData.created_at);
    } catch (dateError) {
      console.error('🚨 ERROR: Invalid created_at date format:', callData.created_at);
      return false;
    }
    
    // Check call_length is a number or can be converted to one
    if (callData.call_length !== undefined && callData.call_length !== null) {
      if (isNaN(Number(callData.call_length))) {
        console.error('🚨 ERROR: call_length is not a valid number:', callData.call_length);
        return false;
      }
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
      transcript_length: callData.transcript ? callData.transcript.length : 0,
      summary_length: callData.summary ? callData.summary.length : 0,
    };
    
    console.log('📊 DATA: Call data summary:', JSON.stringify(callDataSummary));
    
    if (callData.variables) {
      console.log('📊 DATA: Variables keys:', Object.keys(callData.variables));
      // Log a sample of variables for debugging
      const sampleVars = {};
      Object.keys(callData.variables).slice(0, 5).forEach(key => {
        sampleVars[key] = callData.variables[key];
      });
      console.log('📊 DATA: Sample variables:', JSON.stringify(sampleVars));
    }
    
    if (callData.metadata) {
      console.log('📊 DATA: Metadata keys:', Object.keys(callData.metadata));
    }
  } catch (error) {
    console.error('⚠️ WARNING: Error logging call data:', error.message);
  }
}
