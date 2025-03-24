
/**
 * Extract reservation success value from webhook data
 * Checks both the old format (variables.reservation_success) and 
 * the new format (analysis["was a booking made?"])
 */
export function extractReservationSuccess(webhookData: any): boolean {
  console.log('🔍 DIAGNOSTIC: Extracting reservation success from webhook data');
  
  // First check for the analysis field with the "was a booking made?" key
  if (webhookData.analysis && 
      webhookData.analysis["was a booking made?"] !== undefined) {
    const bookingStatus = Boolean(webhookData.analysis["was a booking made?"]);
    console.log('🔍 DIAGNOSTIC: Found booking status in analysis:', bookingStatus);
    return bookingStatus;
  }
  
  // Fall back to the old format if available
  if (webhookData.variables && 
      webhookData.variables.reservation_success !== undefined) {
    const bookingStatus = webhookData.variables.reservation_success === "true" || 
                         webhookData.variables.reservation_success === true;
    console.log('🔍 DIAGNOSTIC: Found booking status in variables:', bookingStatus);
    return bookingStatus;
  }
  
  // Default to false if neither format is found
  console.log('⚠️ WARNING: No booking status found in webhook data, defaulting to false');
  return false;
}

// Extract relevant fields from webhook data for the call record
export function extractCallData(webhookData: any) {
  console.log('🔍 DIAGNOSTIC: Extracting call data from webhook');
  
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

  // Log missing required fields with WARNING level
  if (!call_id) {
    console.warn('⚠️ WARNING: call_id missing from webhook data');
  }
  if (!cheslin_phone_number) {
    console.warn('⚠️ WARNING: cheslin_phone_number (to) missing from webhook data');
  }
  if (!from_number) {
    console.warn('⚠️ WARNING: from_number (from) missing from webhook data');
  }
  if (!created_at) {
    console.warn('⚠️ WARNING: created_at missing from webhook data');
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
  
  console.log('✅ SUCCESS: Call data extracted successfully');
  console.log('📊 DATA: Extracted call data preview:', JSON.stringify({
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
  console.log('🔍 DIAGNOSTIC: Validating webhook data');
  
  const { call_id, to: cheslin_phone_number, from: from_number } = webhookData;
  
  let isValid = true;
  let validationErrors = [];
  
  if (!call_id) {
    console.error('🚨 ERROR: Validation failed: missing call_id');
    validationErrors.push('missing call_id');
    isValid = false;
  }
  
  if (!cheslin_phone_number) {
    console.error('🚨 ERROR: Validation failed: missing cheslin_phone_number (to field)');
    validationErrors.push('missing cheslin_phone_number (to field)');
    isValid = false;
  }
  
  if (!from_number) {
    console.error('🚨 ERROR: Validation failed: missing from_number (from field)');
    validationErrors.push('missing from_number (from field)');
    isValid = false;
  }
  
  if (isValid) {
    console.log('✅ SUCCESS: Validation passed for all required fields');
  } else {
    console.error('🚨 ERROR: Validation failed with errors:', validationErrors.join(', '));
  }
  
  return isValid;
}
