
import { createSupabaseClient } from "../utils/supabaseClient.ts";

// Store the raw webhook call data in the database
export async function storeWebhookCall(webhookData: any) {
  const supabaseClient = createSupabaseClient();
  console.log('Storing webhook data in webhook_calls table');
  
  const { data: webhookCall, error: webhookError } = await supabaseClient
    .from('webhook_calls')
    .insert({
      call_data: webhookData,
      processed: false
    })
    .select()
    .single();

  if (webhookError) {
    console.error('Error storing webhook data:', webhookError);
    console.error('Error details:', webhookError.message, webhookError.code, webhookError.details);
    throw webhookError;
  }

  console.log('Webhook data stored with ID:', webhookCall.id);
  return webhookCall;
}

// Update webhook call as processed
export async function markWebhookAsProcessed(webhookId: string) {
  const supabaseClient = createSupabaseClient();
  console.log(`Marking webhook ${webhookId} as processed`);
  
  const { error } = await supabaseClient
    .from('webhook_calls')
    .update({ processed: true })
    .eq('id', webhookId);

  if (error) {
    console.error(`Error marking webhook ${webhookId} as processed:`, error);
    console.error('Error details:', error.message, error.code, error.details);
    throw error;
  }

  console.log(`Webhook ${webhookId} marked as processed successfully`);
}

// Create a call record via RPC
export async function createCallViaRPC(callData: any) {
  const supabaseClient = createSupabaseClient();
  console.log('Creating call record via RPC with data:', JSON.stringify({
    call_id: callData.call_id,
    cheslin_phone_number: callData.cheslin_phone_number,
    from_number: callData.from_number,
    call_length: callData.call_length,
    // Excluding large fields like transcript from logs
  }));
  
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
    console.error('RPC insertion failed:', error);
    console.error('RPC error details:', error.message, error.code, error.details);
    throw error;
  }
  
  console.log('Call record created via RPC:', data);
  return data;
}

// Create a call record via direct insertion
export async function createCallDirectly(callData: any) {
  const supabaseClient = createSupabaseClient();
  console.log('Creating call record via direct insertion with data:', JSON.stringify({
    call_id: callData.call_id,
    cheslin_phone_number: callData.cheslin_phone_number,
    from_number: callData.from_number,
    call_length: callData.call_length,
    // Excluding large fields like transcript from logs
  }));
  
  // Check if the record already exists
  const { data: existingRecord, error: checkError } = await supabaseClient
    .from('calls')
    .select('id')
    .eq('call_id', callData.call_id)
    .maybeSingle();
    
  if (checkError) {
    console.error('Error checking for existing call record:', checkError);
  }
  
  if (existingRecord) {
    console.warn(`Call record with call_id ${callData.call_id} already exists, skipping insertion`);
    return existingRecord;
  }
  
  // Proceed with insertion if no record exists
  const { data, error } = await supabaseClient
    .from('calls')
    .insert({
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
    })
    .select();
  
  if (error) {
    console.error('Direct insert failed:', error);
    console.error('Insert error details:', error.message, error.code, error.details);
    
    // Additional debugging for constraint violations
    if (error.code === '23505') { // Unique violation
      console.error('Unique constraint violation. This record might already exist.');
    }
    
    throw error;
  }
  
  console.log('Call record created via direct insert:', data);
  return data;
}
