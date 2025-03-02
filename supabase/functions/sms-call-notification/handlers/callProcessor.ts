
import { SupabaseClient } from '@supabase/supabase-js';
import { CallRecord } from '../types/index.ts';

// Process the call record from the webhook payload
export async function processCall(
  supabase: SupabaseClient, 
  requestData: any
): Promise<CallRecord | null> {
  try {
    console.log('Processing call record');
    
    // Extract the call record from the webhook payload
    if (!requestData || !requestData.record) {
      console.error('Invalid request data: No record found');
      return null;
    }
    
    const record = requestData.record;
    console.log('Call record extracted:', record);
    
    // Validate required fields
    if (!record.id || !record.user_id) {
      console.error('Invalid call record: Missing required fields');
      return null;
    }
    
    // Return the processed call record
    return record as CallRecord;
  } catch (error) {
    console.error('Error processing call record:', error);
    return null;
  }
}
