
/**
 * Extract reservation success value from webhook data
 * Checks both the old format (variables.reservation_success) and 
 * the new format (analysis["was a booking made?"])
 */
export function extractReservationSuccess(webhookData: any): boolean {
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

  // Extract reservation success from analysis field if it exists
  const reservationSuccess = extractReservationSuccess(webhookData);
  
  return {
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
}

// Validate required fields in the webhook data
export function validateWebhookData(webhookData: any): boolean {
  const { call_id, to: cheslin_phone_number, from: from_number } = webhookData;
  
  if (!call_id || !cheslin_phone_number || !from_number) {
    console.error(`Missing required fields in webhook data:
      call_id: ${!!call_id},
      cheslin_phone_number: ${!!cheslin_phone_number},
      from_number: ${!!from_number}`);
    return false;
  }
  
  return true;
}
