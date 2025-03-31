
// Extract call data from the webhook payload
export function extractCallData(webhookData: any) {
  console.log('🔍 Extracting call data from webhook');
  
  // Log available keys for debugging
  console.log('🔍 Available webhook data keys:', Object.keys(webhookData));
  
  // Extract call_id with fallback to c_id
  const callId = webhookData.call_id || webhookData.c_id;
  
  // Extract phone numbers
  const cheslinPhoneNumber = webhookData.to;
  const fromNumber = webhookData.from;
  
  // Extract call length
  const callLength = parseFloat(webhookData.call_length) || 0;
  
  // Extract created_at with fallbacks
  const createdAt = webhookData.created_at || webhookData.timestamp || new Date().toISOString();
  
  // Extract transcript from different possible locations
  const transcript = webhookData.concatenated_transcript || 
                    (webhookData.transcripts ? webhookData.transcripts.join('\n') : null);
  
  // Extract summary
  const summary = webhookData.summary;
  
  // Extract reservation success info
  let reservationSuccess = false;
  try {
    if (webhookData.analysis && webhookData.analysis.user_wants_to_book_appointment !== undefined) {
      reservationSuccess = !!webhookData.analysis.user_wants_to_book_appointment;
      console.log('✅ Found booking status in analysis.user_wants_to_book_appointment:', reservationSuccess);
    } else if (webhookData.variables && webhookData.variables.reservation_success !== undefined) {
      reservationSuccess = webhookData.variables.reservation_success === true || 
                          webhookData.variables.reservation_success === 'true';
      console.log('✅ Found booking status in variables.reservation_success:', reservationSuccess);
    }
  } catch (error) {
    console.error('❌ Error extracting reservation status:', error.message);
  }
  
  // Extract variables and metadata
  const variables = webhookData.variables || {};
  const metadata = webhookData.metadata || {};
  
  // Log extracted data for debugging
  const logData = {
    call_id: callId,
    from_number: fromNumber,
    cheslin_phone_number: cheslinPhoneNumber,
    call_length: callLength,
    created_at: createdAt,
    has_transcript: !!transcript,
    transcript_length: transcript ? transcript.length : 0,
    has_summary: !!summary,
    summary_length: summary ? summary.length : 0,
    reservation_success: reservationSuccess,
    has_variables: !!Object.keys(variables).length,
    has_metadata: !!Object.keys(metadata).length
  };
  
  console.log('📊 Extracted call data:', JSON.stringify(logData, null, 2));
  
  return {
    call_id: callId,
    cheslin_phone_number: cheslinPhoneNumber,
    from_number: fromNumber,
    call_length: callLength,
    created_at: createdAt,
    transcript: transcript,
    summary: summary,
    reservation_success: reservationSuccess,
    variables: variables,
    metadata: metadata
  };
}
