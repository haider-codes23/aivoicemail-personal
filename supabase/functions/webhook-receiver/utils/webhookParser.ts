
/**
 * Extract reservation success value from webhook data
 * Checks both the old format (variables.reservation_success) and 
 * the new format (analysis["was a booking made?"])
 */
export function extractReservationSuccess(webhookData: any): boolean {
  console.log('Extracting reservation success from webhook data');
  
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

// Extract relevant fields from webhook data for the call record
export function extractCallData(webhookData: any) {
  console.log('Extracting call data from webhook');
  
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
  } = webhookData;

  if (!call_id) {
    console.warn('call_id missing from webhook data');
  }
  if (!cheslin_phone_number) {
    console.warn('cheslin_phone_number (to) missing from webhook data');
  }
  if (!from_number) {
    console.warn('from_number (from) missing from webhook data');
  }
  if (!created_at) {
    console.warn('created_at missing from webhook data');
  }

  // Extract reservation success from analysis field if it exists
  const reservationSuccess = extractReservationSuccess(webhookData);
  
  const callData = {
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
  };
  
  console.log('Extracted call data:', JSON.stringify({
    call_id: callData.call_id,
    cheslin_phone_number: callData.cheslin_phone_number,
    from_number: callData.from_number,
    call_length: callData.call_length,
    created_at: callData.created_at,
    reservation_success: callData.reservation_success,
    // Excluding large fields from logs
  }));
  
  return callData;
}

// Validate required fields in the webhook data
export function validateWebhookData(webhookData: any): boolean {
  console.log('Validating webhook data');
  
  const { call_id, to: cheslin_phone_number, from: from_number } = webhookData;
  
  if (!call_id) {
    console.error('Validation failed: missing call_id');
    return false;
  }
  
  if (!cheslin_phone_number) {
    console.error('Validation failed: missing cheslin_phone_number (to field)');
    return false;
  }
  
  if (!from_number) {
    console.error('Validation failed: missing from_number (from field)');
    return false;
  }
  
  console.log('Validation passed for required fields: call_id, cheslin_phone_number, from_number');
  return true;
}
