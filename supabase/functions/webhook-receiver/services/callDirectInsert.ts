
import { createSupabaseClient } from "../utils/supabaseClient.ts";

// Check if a call record already exists
export async function checkCallExists(callId: string) {
  const supabaseClient = createSupabaseClient();
  console.log('🔍 DIAGNOSTIC: Checking if call record already exists');
  
  try {
    const { data: existingRecord, error: checkError } = await supabaseClient
      .from('calls')
      .select('id')
      .eq('call_id', callId)
      .maybeSingle();
      
    if (checkError) {
      console.error('🚨 ERROR: Error checking for existing call record:', checkError.message);
      console.error('🚨 ERROR: Check error details:', checkError.code, checkError.details);
    }
    
    return existingRecord;
  } catch (error) {
    console.error('🚨 ERROR: Exception checking call existence:', error.message);
    return null;
  }
}

// Attempt to get calls table schema
export async function getCallsTableSchema() {
  const supabaseClient = createSupabaseClient();
  console.log('🔍 DIAGNOSTIC: Attempting to fetch calls table schema');
  
  try {
    const { data: tableInfo, error: tableError } = await supabaseClient
      .from('calls')
      .select('*')
      .limit(1);
      
    if (tableError) {
      console.error('🚨 ERROR: Could not fetch table schema:', tableError.message);
      return null;
    } else {
      console.log('📊 DATA: Calls table schema keys:', tableInfo.length > 0 ? Object.keys(tableInfo[0]) : 'No records found');
      return tableInfo.length > 0 ? Object.keys(tableInfo[0]) : null;
    }
  } catch (schemaError) {
    console.error('⚠️ WARNING: Error fetching table schema:', schemaError.message);
    return null;
  }
}

// Prepare call data with fallbacks
export function prepareCallDataWithFallbacks(callData: any) {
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
  return insertData;
}

// Create a call record via direct insertion
export async function insertCall(insertData: any) {
  const supabaseClient = createSupabaseClient();
  console.log('🔍 DIAGNOSTIC: Performing direct insert into calls table');
  
  try {
    const { data, error } = await supabaseClient
      .from('calls')
      .insert(insertData)
      .select();
    
    if (error) {
      console.error('🚨 ERROR: Direct insert failed:', error.message);
      console.error('🚨 ERROR: Insert error details:', error.code, error.details);
      console.error('🚨 ERROR: Insert error hint:', error.hint || 'No hint available');
      console.error('🚨 ERROR: Full error object:', JSON.stringify(error));
      throw error;
    }
    
    console.log('✅ SUCCESS: Call record created via direct insert:', JSON.stringify(data));
    return data;
  } catch (error) {
    console.error('🚨 CRITICAL ERROR: Exception in insertCall:', error.message);
    console.error('Stack trace:', error.stack);
    throw error;
  }
}

// Update an existing call record
export async function updateCall(callId: string, insertData: any) {
  const supabaseClient = createSupabaseClient();
  console.log('🔍 DIAGNOSTIC: Updating existing call record');
  
  try {
    const { data: updateData, error: updateError } = await supabaseClient
      .from('calls')
      .update(insertData)
      .eq('call_id', callId)
      .select();
      
    if (updateError) {
      console.error('🚨 ERROR: Update failed:', updateError.message);
      throw updateError;
    }
    
    console.log('✅ SUCCESS: Call record updated:', JSON.stringify(updateData));
    return updateData;
  } catch (updateError) {
    console.error('🚨 ERROR: Failed to update call record:', updateError);
    throw updateError;
  }
}

// Create a call record via direct insertion
export async function createCallDirectly(callData: any) {
  try {
    // Check if the record already exists
    const existingRecord = await checkCallExists(callData.call_id);
    
    if (existingRecord) {
      console.warn(`⚠️ WARNING: Call record with call_id ${callData.call_id} already exists, skipping insertion`);
      return existingRecord;
    }
    
    // Proceed with insertion if no record exists
    console.log('🔍 DIAGNOSTIC: No existing record found, proceeding with insertion');
    
    // Try to fetch table schema for debugging
    await getCallsTableSchema();
    
    // Prepare the data with fallbacks
    const insertData = prepareCallDataWithFallbacks(callData);
    
    try {
      // Try insertion
      return await insertCall(insertData);
    } catch (error) {
      // If it's a constraint violation, try updating instead
      if (error.code === '23505') { // Unique violation
        console.warn('⚠️ WARNING: Unique constraint violation. Attempting update instead.');
        return await updateCall(insertData.call_id, insertData);
      }
      
      throw error;
    }
  } catch (error) {
    console.error('🚨 CRITICAL ERROR: Exception in createCallDirectly:', error.message);
    console.error('Stack trace:', error.stack);
    throw error;
  }
}
