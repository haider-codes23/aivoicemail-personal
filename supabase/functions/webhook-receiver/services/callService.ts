
import { createSupabaseClient } from "../utils/supabaseClient.ts";

// Store the raw webhook call data in the database
export async function storeWebhookCall(webhookData: any) {
  const supabaseClient = createSupabaseClient();
  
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
    throw webhookError;
  }

  console.log('Webhook data stored with ID:', webhookCall.id);
  return webhookCall;
}

// Update webhook call as processed
export async function markWebhookAsProcessed(webhookId: string) {
  const supabaseClient = createSupabaseClient();
  
  await supabaseClient
    .from('webhook_calls')
    .update({ processed: true })
    .eq('id', webhookId);

  console.log('Webhook marked as processed');
}

// Create a call record via RPC
export async function createCallViaRPC(callData: any) {
  const supabaseClient = createSupabaseClient();
  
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
    throw error;
  }
  
  console.log('Call record created via RPC:', data);
  return data;
}

// Create a call record via direct insertion
export async function createCallDirectly(callData: any) {
  const supabaseClient = createSupabaseClient();
  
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
    throw error;
  }
  
  console.log('Call record created via direct insert:', data);
  return data;
}
