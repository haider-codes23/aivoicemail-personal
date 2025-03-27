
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
    // Log the keys available in the webhook data for diagnostic purposes
    console.log('🔍 DIAGNOSTIC: Available webhook data keys:', Object.keys(webhookData));
    
    // Extract data with fallbacks for different field names
    // IMPORTANT: In the provided webhook structure, 'to' and 'from' might be reversed from what we expect
    // Let's extract them carefully and validate
    
    const callId = webhookData.call_id || webhookData.c_id || '';
    const fromNumber = webhookData.from || '';
    const cheslinNumber = webhookData.to || '';
    const callLength = typeof webhookData.call_length === 'number' ? webhookData.call_length : 
                      webhookData.corrected_duration ? Number(webhookData.corrected_duration) / 60 : 0;
    
    // Extract timestamp - support multiple formats
    let createdAt = null;
    if (webhookData.created_at) {
      createdAt = webhookData.created_at;
    } else if (webhookData.started_at) {
      createdAt = webhookData.started_at;
    } else if (webhookData.timestamp) {
      createdAt = webhookData.timestamp;
    } else {
      createdAt = new Date().toISOString();
    }
    
    // Extract transcript
    const transcript = webhookData.concatenated_transcript || '';
    
    // Extract summary
    const summary = webhookData.summary || '';
    
    // Extract reservation success
    const reservationSuccess = extractReservationSuccess(webhookData);
    
    // Extract variables and metadata
    const variables = webhookData.variables || {};
    const metadata = webhookData.metadata || {};
    
    // Add additional useful fields from the webhook to metadata
    const enhancedMetadata = {
      ...metadata,
      disposition_tag: webhookData.disposition_tag,
      call_ended_by: webhookData.call_ended_by,
      status: webhookData.status,
      inbound: webhookData.inbound,
      pathway_id: webhookData.pathway_id,
      recording_url: webhookData.recording_url,
      pathway_tags: webhookData.pathway_tags
    };

    // Log extracted data for diagnostics
    console.log('📊 DIAGNOSTIC: Extracted call data:', {
      call_id: callId,
      from_number: fromNumber,
      cheslin_phone_number: cheslinNumber,
      call_length: callLength,
      created_at: createdAt,
      has_transcript: !!transcript,
      transcript_length: transcript ? transcript.length : 0,
      has_summary: !!summary,
      summary_length: summary ? summary.length : 0,
      reservation_success: reservationSuccess,
      has_variables: !!Object.keys(variables).length,
      has_metadata: !!Object.keys(enhancedMetadata).length
    });

    return {
      call_id: callId,
      cheslin_phone_number: cheslinNumber,
      from_number: fromNumber,
      call_length: callLength,
      created_at: createdAt,
      transcript: transcript,
      summary: summary,
      reservation_success: reservationSuccess,
      variables: variables,
      metadata: enhancedMetadata
    };
  } catch (error) {
    console.error('🚨 ERROR: Exception extracting call data:', error.message);
    console.error('Stack trace:', error.stack);
    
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
      metadata: { error: 'Data extraction failed', original_webhook_keys: Object.keys(webhookData || {}) }
    };
    
    console.log('⚠️ WARNING: Using fallback call data due to extraction error');
    return fallbackCallData;
  }
}
