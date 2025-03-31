
import { SupabaseClient } from 'https://esm.sh/@supabase/supabase-js@2.7.1';
import { CallRecord } from '../types/index.ts';

// Process call data from webhook into a structured call record
export async function processCall(
  supabase: SupabaseClient,
  requestData: any
): Promise<CallRecord | null> {
  try {
    console.log('Processing call data');
    
    // If the request data is a string (which might happen with urlencoded data), try to parse it
    let callRecord = requestData;
    if (typeof requestData === 'string') {
      try {
        callRecord = JSON.parse(requestData);
      } catch (e) {
        console.error('Failed to parse call record string:', e);
        return null;
      }
    }
    
    // Validate required fields
    if (!callRecord.id || !callRecord.from_number || !callRecord.cheslin_phone_number) {
      console.error('Missing required fields in call record', {
        id: !!callRecord.id,
        from_number: !!callRecord.from_number,
        cheslin_phone_number: !!callRecord.cheslin_phone_number
      });
      
      // Try to find more information in the request data if available
      console.log('Call record keys available:', Object.keys(callRecord));
      
      return null;
    }
    
    console.log('Call record processed successfully');
    return callRecord as CallRecord;
  } catch (error) {
    console.error('Error processing call record:', error);
    return null;
  }
}
