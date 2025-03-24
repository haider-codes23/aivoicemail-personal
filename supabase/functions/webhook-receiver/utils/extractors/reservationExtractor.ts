
/**
 * Utilities for extracting reservation success status from webhook data
 */

/**
 * Extract reservation success value from webhook data
 * Checks multiple formats:
 * 1. analysis["was a booking made?"]
 * 2. analysis.user_wants_to_book_appointment
 * 3. variables.reservation_success
 * 4. analysis.booking_status
 * 5. metadata.booking_made
 * 6. analysis.booking_confirmed
 * 7. variables.booking_status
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
    
    // Check for booking_confirmed field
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
    
    // Check for booking_status in variables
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
    
    // Check in metadata object for any field containing booking or reservation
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
