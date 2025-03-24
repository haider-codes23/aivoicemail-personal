
/**
 * Utilities for extracting call data from webhook payloads
 */

import { extractReservationSuccess } from './reservationExtractor.ts';

/**
 * Extract relevant fields from webhook data for the call record
 */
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
