
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log('Received webhook request');
    
    const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
    
    if (!supabaseUrl || !supabaseServiceKey) {
      console.error('Missing Supabase credentials');
      throw new Error('Missing Supabase credentials');
    }
    
    const supabaseClient = createClient(supabaseUrl, supabaseServiceKey);

    // Get the webhook payload
    const webhookData = await req.json();
    console.log('Webhook data received:', JSON.stringify(webhookData, null, 2));

    // Store raw webhook data first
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

    try {
      // Extract relevant fields from webhook data
      const {
        call_id,
        call_length,
        to: cheslin_phone_number,
        from: from_number,
        created_at,
        variables,
        metadata,
        summary,
        concatenated_transcript: transcript,
        analysis
      } = webhookData;

      // Validate required fields
      if (!call_id || !cheslin_phone_number || !from_number) {
        throw new Error(`Missing required fields in webhook data:
          call_id: ${!!call_id},
          cheslin_phone_number: ${!!cheslin_phone_number},
          from_number: ${!!from_number}`);
      }

      // Extract reservation success from analysis field if it exists
      const reservationSuccess = extractReservationSuccess(webhookData);
      console.log('Extracted reservation success:', reservationSuccess);

      // Log the full payload we're about to send to the database
      const callPayload = {
        call_id,
        cheslin_phone_number,
        from_number,
        call_length,
        created_at,
        transcript,
        summary,
        reservation_success: reservationSuccess,
        variables,
        metadata
      };
      
      console.log('Creating call record with data:', JSON.stringify(callPayload, null, 2));

      // First attempt: Use RPC for insertion
      let insertError = null;
      let callRecordCreated = false;
      
      try {
        const { data: insertedCall, error } = await supabaseClient.rpc(
          'insert_call_directly',
          {
            p_call_id: call_id,
            p_cheslin_phone_number: cheslin_phone_number,
            p_from_number: from_number,
            p_call_length: call_length || 0,
            p_created_at: created_at,
            p_transcript: transcript || '',
            p_summary: summary || '',
            p_reservation_success: reservationSuccess,
            p_variables: variables || {},
            p_metadata: metadata || {}
          }
        );
        
        if (error) {
          console.error('RPC insertion failed:', error);
          insertError = error;
        } else {
          console.log('Call record created via RPC:', insertedCall);
          callRecordCreated = true;
        }
      } catch (rpcError) {
        console.error('RPC call threw an exception:', rpcError);
        insertError = rpcError;
      }

      // Second attempt: Use direct insertion if RPC failed
      if (!callRecordCreated) {
        console.warn('RPC insert failed, falling back to direct insertion');
        try {
          const { data: directInsert, error: directError } = await supabaseClient
            .from('calls')
            .insert({
              call_id,
              cheslin_phone_number,
              from_number,
              call_length: call_length || 0,
              created_at,
              transcript: transcript || '',
              summary: summary || '',
              reservation_success: reservationSuccess,
              variables: variables || {},
              metadata: metadata || {}
            })
            .select();
          
          if (directError) {
            console.error('Direct insert also failed:', directError);
            throw directError;
          }
          
          console.log('Call record created via direct insert:', directInsert);
          callRecordCreated = true;
        } catch (directInsertError) {
          console.error('Direct insert threw an exception:', directInsertError);
          throw new Error(`Both RPC and direct insert failed. Last error: ${directInsertError.message}`);
        }
      }

      if (!callRecordCreated) {
        throw new Error(`Failed to create call record: ${insertError?.message || 'Unknown error'}`);
      }

      // Mark webhook call as processed
      await supabaseClient
        .from('webhook_calls')
        .update({ processed: true })
        .eq('id', webhookCall.id);

      console.log('Webhook marked as processed');

    } catch (callProcessingError) {
      console.error('Error processing call data:', callProcessingError);
      
      return new Response(
        JSON.stringify({ 
          success: true, 
          message: "Webhook stored but processing failed",
          error: callProcessingError.message 
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 202, // Accepted but with issues
        }
      );
    }

    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });

  } catch (error) {
    console.error('Error processing webhook:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});

/**
 * Extract reservation success value from webhook data
 * Checks both the old format (variables.reservation_success) and 
 * the new format (analysis["was a booking made?"])
 */
function extractReservationSuccess(webhookData: any): boolean {
  // First check for the analysis field with the "was a booking made?" key
  if (webhookData.analysis && 
      webhookData.analysis["was a booking made?"] !== undefined) {
    console.log('Found booking status in analysis:', webhookData.analysis["was a booking made?"]);
    // Convert to boolean
    return Boolean(webhookData.analysis["was a booking made?"]);
  }
  
  // Fall back to the old format if available
  if (webhookData.variables && 
      webhookData.variables.reservation_success !== undefined) {
    console.log('Found booking status in variables:', webhookData.variables.reservation_success);
    // Check if it's a string "true" or boolean true
    return webhookData.variables.reservation_success === "true" || 
           webhookData.variables.reservation_success === true;
  }
  
  // Default to false if neither format is found
  console.log('No booking status found, defaulting to false');
  return false;
}
