
/**
 * Extract reservation success value from webhook data
 * Checks multiple formats:
 * 1. analysis["was a booking made?"]
 * 2. analysis.user_wants_to_book_appointment
 * 3. variables.reservation_success
 * 4. analysis.booking_status
 * 5. metadata.booking_made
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
      call_length,
      to: cheslin_phone_number,
      from: from_number,
      created_at,
      variables,
      metadata,
      summary,
      concatenated_transcript: transcript,
      transcript: direct_transcript, // Some providers use transcript directly
    } = webhookData;

    // Use c_id as a fallback if call_id is not available
    const finalCallId = call_id || c_id || metadata?.call_id || variables?.call_id;
    
    // Get transcript from the most appropriate source
    const finalTranscript = transcript || direct_transcript || metadata?.transcript || variables?.transcript || '';
    
    // Get phone numbers with fallbacks
    const finalCheslinNumber = cheslin_phone_number || metadata?.to || variables?.to || '';
    const finalFromNumber = from_number || metadata?.from || variables?.from || '';
    
    // Get created_at with fallback
    const finalCreatedAt = created_at || metadata?.created_at || variables?.created_at || new Date().toISOString();
    
    // Get summary with fallback
    const finalSummary = summary || metadata?.summary || variables?.summary || '';
    
    // Get call_length with fallback and validation
    let finalCallLength = call_length;
    if (finalCallLength === undefined || finalCallLength === null) {
      finalCallLength = metadata?.call_length || variables?.call_length || 0;
    }
    
    // Ensure call_length is a number
    if (typeof finalCallLength !== 'number') {
      // Try to convert to number if it's a string
      finalCallLength = parseFloat(finalCallLength) || 0;
    }

    // Log missing required fields with WARNING level
    if (!finalCallId) {
      console.warn('⚠️ WARNING: call_id and c_id missing from webhook data');
    }
    if (!finalCheslinNumber) {
      console.warn('⚠️ WARNING: cheslin_phone_number (to) missing from webhook data');
    }
    if (!finalFromNumber) {
      console.warn('⚠️ WARNING: from_number (from) missing from webhook data');
    }
    if (!finalCreatedAt) {
      console.warn('⚠️ WARNING: created_at missing from webhook data');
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
    throw new Error(`Failed to extract call data: ${error.message}`);
  }
}

// Validate required fields in the webhook data
export function validateWebhookData(webhookData: any): boolean {
  console.log('🔍 DIAGNOSTIC: Validating webhook data');
  
  try {
    // Check for call_id in multiple potential locations
    const call_id = webhookData.call_id || 
                    webhookData.c_id || 
                    (webhookData.metadata && webhookData.metadata.call_id) || 
                    (webhookData.variables && webhookData.variables.call_id);
                    
    // Check for cheslin_phone_number in multiple potential locations
    const cheslin_phone_number = webhookData.to || 
                                 (webhookData.metadata && webhookData.metadata.to) || 
                                 (webhookData.variables && webhookData.variables.to);
                                 
    // Check for from_number in multiple potential locations
    const from_number = webhookData.from || 
                         (webhookData.metadata && webhookData.metadata.from) || 
                         (webhookData.variables && webhookData.variables.from);
    
    let isValid = true;
    let validationErrors = [];
    
    if (!call_id) {
      console.error('🚨 ERROR: Validation failed: missing call_id and c_id');
      validationErrors.push('missing call_id and c_id');
      // Proceed anyway, might not be fatal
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
      console.error('⚠️ WARNING: Validation failed with errors:', validationErrors.join(', '));
      console.log('📊 DATA: Webhook data preview for debugging:', JSON.stringify({
        call_id: webhookData.call_id,
        c_id: webhookData.c_id,
        to: webhookData.to,
        from: webhookData.from,
        // Limited preview of other fields
        has_metadata: !!webhookData.metadata,
        has_variables: !!webhookData.variables
      }));
      
      // We'll try to proceed with best efforts even if validation fails
      return true;
    }
    
    return true;
  } catch (error) {
    console.error('🚨 ERROR: Exception in validateWebhookData:', error);
    // Try to proceed even if validation fails
    return true;
  }
}

