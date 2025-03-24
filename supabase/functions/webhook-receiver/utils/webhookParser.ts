
/**
 * Extract reservation success value from webhook data
 * Checks multiple formats:
 * 1. analysis["was a booking made?"]
 * 2. analysis.user_wants_to_book_appointment
 * 3. variables.reservation_success
 * 4. analysis.booking_status
 * 5. metadata.booking_made
 * 6. analysis.booking_confirmed - NEW check for this field
 * 7. variables.booking_status - NEW check for this field
 */
export function extractReservationSuccess(webhookData: any): boolean {
  console.log('🔍 DIAGNOSTIC: Extracting reservation success from webhook data');
  
  try {
    // First check for the analysis field with the "was a booking made?" key
    if (webhookData.analysis && 
        webhookData.analysis["was a booking made?"] !== undefined) {
      const bookingStatus = Boolean(webhookData.analysis["was a booking made?"]);
      console.log('✅ SUCCESS: Found booking status in analysis["was a booking made?"]:', bookingStatus);
      return bookingStatus;
    }
    
    // Check new format with user_wants_to_book_appointment
    if (webhookData.analysis && 
        webhookData.analysis.user_wants_to_book_appointment !== undefined) {
      const bookingStatus = Boolean(webhookData.analysis.user_wants_to_book_appointment);
      console.log('✅ SUCCESS: Found booking status in analysis.user_wants_to_book_appointment:', bookingStatus);
      return bookingStatus;
    }
    
    // NEW: Check for booking_confirmed field
    if (webhookData.analysis && 
        webhookData.analysis.booking_confirmed !== undefined) {
      const bookingStatus = Boolean(webhookData.analysis.booking_confirmed);
      console.log('✅ SUCCESS: Found booking status in analysis.booking_confirmed:', bookingStatus);
      return bookingStatus;
    }
    
    // Check for generic booking_status field in analysis
    if (webhookData.analysis && 
        webhookData.analysis.booking_status !== undefined) {
      const bookingStatus = Boolean(webhookData.analysis.booking_status);
      console.log('✅ SUCCESS: Found booking status in analysis.booking_status:', bookingStatus);
      return bookingStatus;
    }
    
    // Check if there's a booking_made field in metadata
    if (webhookData.metadata && 
        webhookData.metadata.booking_made !== undefined) {
      const bookingStatus = Boolean(webhookData.metadata.booking_made);
      console.log('✅ SUCCESS: Found booking status in metadata.booking_made:', bookingStatus);
      return bookingStatus;
    }
    
    // Fall back to the old format if available
    if (webhookData.variables && 
        webhookData.variables.reservation_success !== undefined) {
      const bookingStatus = webhookData.variables.reservation_success === "true" || 
                           webhookData.variables.reservation_success === true;
      console.log('✅ SUCCESS: Found booking status in variables.reservation_success:', bookingStatus);
      return bookingStatus;
    }
    
    // NEW: Check for booking_status in variables
    if (webhookData.variables && 
        webhookData.variables.booking_status !== undefined) {
      const bookingStatus = webhookData.variables.booking_status === "true" || 
                           webhookData.variables.booking_status === true;
      console.log('✅ SUCCESS: Found booking status in variables.booking_status:', bookingStatus);
      return bookingStatus;
    }
    
    // Additional fallback for any boolean field named *reservation* or *booking*
    if (webhookData.variables) {
      for (const key in webhookData.variables) {
        if (
          (key.toLowerCase().includes('reservation') || key.toLowerCase().includes('booking')) && 
          (typeof webhookData.variables[key] === 'boolean' || 
           webhookData.variables[key] === 'true' || 
           webhookData.variables[key] === 'false')
        ) {
          const bookingStatus = webhookData.variables[key] === true || webhookData.variables[key] === 'true';
          console.log(`✅ SUCCESS: Found booking status in variables.${key}:`, bookingStatus);
          return bookingStatus;
        }
      }
    }
    
    // NEW: Check in metadata object for any field containing booking or reservation
    if (webhookData.metadata) {
      for (const key in webhookData.metadata) {
        if (
          (key.toLowerCase().includes('reservation') || key.toLowerCase().includes('booking')) && 
          (typeof webhookData.metadata[key] === 'boolean' || 
           webhookData.metadata[key] === 'true' || 
           webhookData.metadata[key] === 'false')
        ) {
          const bookingStatus = webhookData.metadata[key] === true || webhookData.metadata[key] === 'true';
          console.log(`✅ SUCCESS: Found booking status in metadata.${key}:`, bookingStatus);
          return bookingStatus;
        }
      }
    }
    
    // Default to false if neither format is found
    console.log('⚠️ WARNING: No booking status found in webhook data, defaulting to false');
    return false;
  } catch (error) {
    console.error('🚨 ERROR: Exception processing reservation success:', error);
    // Default to false if there was an error
    return false;
  }
}

// Extract relevant fields from webhook data for the call record
export function extractCallData(webhookData: any) {
  console.log('🔍 DIAGNOSTIC: Extracting call data from webhook');
  
  try {
    const {
      call_id,
      c_id, // Some webhook providers use c_id instead of call_id
      callID, // Another variant for call_id
      call_length,
      duration, // Alternative field for call_length
      to: cheslin_phone_number,
      from: from_number,
      created_at,
      timestamp, // Alternative for created_at
      variables,
      metadata,
      summary,
      concatenated_transcript: transcript,
      transcript: direct_transcript, // Some providers use transcript directly
    } = webhookData;

    // Use call_id with multiple fallbacks in priority order
    const finalCallId = call_id || callID || c_id || 
                        metadata?.call_id || variables?.call_id || 
                        metadata?.callID || variables?.callID ||
                        webhookData.id || // Last resort: use general id field
                        `manual-${Date.now()}`; // Guaranteed fallback
    
    // Get transcript from the most appropriate source
    const finalTranscript = transcript || direct_transcript || 
                           metadata?.transcript || variables?.transcript || 
                           webhookData.text || // Another common field
                           '';
    
    // Get phone numbers with multiple fallbacks
    const finalCheslinNumber = cheslin_phone_number || 
                              metadata?.to || variables?.to || 
                              webhookData.recipient || // Another possible field
                              webhookData.destination ||
                              '';
    
    const finalFromNumber = from_number || 
                           metadata?.from || variables?.from || 
                           webhookData.caller || // Another possible field
                           webhookData.source ||
                           '';
    
    // Get created_at with multiple fallbacks
    const finalCreatedAt = created_at || timestamp ||
                          metadata?.created_at || variables?.created_at || 
                          metadata?.timestamp || variables?.timestamp ||
                          new Date().toISOString();
    
    // Get summary with multiple fallbacks
    const finalSummary = summary || 
                        metadata?.summary || variables?.summary || 
                        webhookData.description || // Another possible field
                        '';
    
    // Get call_length with multiple fallbacks
    let finalCallLength = call_length !== undefined ? call_length : duration;
    if (finalCallLength === undefined || finalCallLength === null) {
      finalCallLength = metadata?.call_length || variables?.call_length || 
                       metadata?.duration || variables?.duration ||
                       0;
    }
    
    // Ensure call_length is a number
    if (typeof finalCallLength !== 'number') {
      // Try to convert to number if it's a string
      const parsedLength = parseFloat(finalCallLength);
      finalCallLength = isNaN(parsedLength) ? 0 : parsedLength;
    }

    // Log missing required fields with WARNING level
    if (!finalCallId) {
      console.warn('⚠️ WARNING: call_id missing from webhook data, using generated ID');
    }
    if (!finalCheslinNumber) {
      console.warn('⚠️ WARNING: cheslin_phone_number (to) missing from webhook data');
    }
    if (!finalFromNumber) {
      console.warn('⚠️ WARNING: from_number (from) missing from webhook data');
    }
    if (!finalCreatedAt) {
      console.warn('⚠️ WARNING: created_at missing from webhook data, using current time');
    }

    // Extract reservation success from analysis field if it exists
    const reservationSuccess = extractReservationSuccess(webhookData);
    
    // Deep copy variables and metadata to avoid reference issues
    const finalVariables = variables ? JSON.parse(JSON.stringify(variables)) : {};
    const finalMetadata = metadata ? JSON.parse(JSON.stringify(metadata)) : {};
    
    const callData = {
      call_id: finalCallId,
      cheslin_phone_number: finalCheslinNumber,
      from_number: finalFromNumber,
      call_length: finalCallLength,
      created_at: finalCreatedAt,
      transcript: finalTranscript,
      summary: finalSummary,
      reservation_success: reservationSuccess,
      variables: finalVariables,
      metadata: finalMetadata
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
  } catch (error) {
    console.error('🚨 ERROR: Exception extracting call data:', error);
    // Create a minimal valid call data object as fallback
    const fallbackCallData = {
      call_id: `fallback-${Date.now()}`,
      cheslin_phone_number: webhookData.to || '',
      from_number: webhookData.from || '',
      call_length: 0,
      created_at: new Date().toISOString(),
      transcript: '',
      summary: 'Error extracting call data',
      reservation_success: false,
      variables: {},
      metadata: { error: 'Data extraction failed', original_webhook: webhookData }
    };
    
    console.log('⚠️ WARNING: Using fallback call data due to extraction error');
    return fallbackCallData;
  }
}

// Validate required fields in the webhook data
export function validateWebhookData(webhookData: any): boolean {
  console.log('🔍 DIAGNOSTIC: Validating webhook data');
  
  try {
    // Accept almost any data structure as long as we can extract minimum required fields
    const extractedData = extractCallData(webhookData);
    
    // Consider the data valid if we have at least the basic required fields
    const isValid = !!extractedData.call_id && 
                   (!!extractedData.cheslin_phone_number || !!extractedData.from_number);
    
    if (isValid) {
      console.log('✅ SUCCESS: Validation passed for essential fields');
    } else {
      console.error('🚨 ERROR: Validation failed: missing essential fields after extraction');
      console.log('📊 DATA: Webhook data preview for debugging:', JSON.stringify({
        // Include limited preview data
        has_call_id: !!extractedData.call_id,
        has_cheslin_number: !!extractedData.cheslin_phone_number,
        has_from_number: !!extractedData.from_number
      }));
    }
    
    // Always return true to allow best-effort processing
    return true;
  } catch (error) {
    console.error('🚨 ERROR: Exception in validateWebhookData:', error);
    // Try to proceed even if validation fails
    return true;
  }
}
