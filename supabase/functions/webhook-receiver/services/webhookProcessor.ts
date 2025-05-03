import { createSupabaseClient } from "../utils/supabaseClient.ts";
import { extractCallData } from "../utils/extractors/callDataExtractor.ts";
import { sendTwilioSms, formatSmsMessage } from "../services/twilioService.ts";
import { Resend } from "npm:resend@2.0.0";

export async function processWebhookViaFunction(webhookData: any) {
  console.log('🔄 Processing webhook with direct insert strategy');
  console.log('📊 WEBHOOK DATA KEYS:', Object.keys(webhookData || {}));
  
  try {
    // Create a Supabase client
    const supabase = createSupabaseClient();
    
    // STEP 1: Look up user_id based on Cheslin phone number
    const cheslinPhone = webhookData.to || webhookData.cheslin_phone_number;
    if (!cheslinPhone) {
      console.error('❌ ERROR: No Cheslin phone number in webhook data');
      throw new Error('No Cheslin phone number provided');
    }
    
    const { data: userSettings, error: settingsError } = await supabase
      .from('user_settings')
      .select('user_id, enable_sms_notifications, sms_notification_phone_number, enable_email_notifications, notification_email')
      .eq('cheslin_phone_number', cheslinPhone)
      .single();

    if (settingsError || !userSettings) {
      console.error('❌ ERROR: Could not find user for Cheslin phone:', cheslinPhone);
      throw new Error('Could not associate call with a user');
    }
    
    // STEP 2: Directly insert the webhook data
    console.log('🔄 STEP 2: Inserting webhook data to webhook_calls table');
    const { data: webhookRecord, error: webhookError } = await supabase
      .from('webhook_calls')
      .insert({
        call_data: webhookData,
        processed: false
      })
      .select('id')
      .single();
    
    if (webhookError) {
      console.error('❌ ERROR: Webhook insert failed:', webhookError.message);
      console.error('🔍 ERROR DETAILS:', JSON.stringify(webhookError));
      throw new Error(`Webhook insert failed: ${webhookError.message}`);
    }
    
    if (!webhookRecord) {
      console.error('❌ ERROR: No webhook record returned after insert');
      throw new Error('No webhook record returned after insert');
    }
    
    console.log('✅ SUCCESS: Webhook data stored with ID:', webhookRecord.id);
    
    // STEP 3: Extract call data
    console.log('🔄 STEP 3: Extracting call data');
    const callData = extractCallData(webhookData);
    console.log('📊 EXTRACTED CALL DATA:', JSON.stringify(callData, null, 2));
    
    // STEP 4: Insert call record
    console.log('🔄 STEP 4: Inserting call data to calls table');
    const { data: callRecord, error: callError } = await supabase
      .from('calls')
      .insert({
        call_id: callData.call_id,
        cheslin_phone_number: callData.cheslin_phone_number,
        from_number: callData.from_number,
        call_length: callData.call_length,
        created_at: callData.created_at,
        transcript: callData.transcript,
        summary: callData.summary,
        reservation_success: callData.reservation_success,
        variables: callData.variables,
        metadata: callData.metadata,
        user_id: userSettings.user_id
      })
      .select('id')
      .single();
    
    if (callError) {
      console.error('❌ ERROR: Call insert failed:', callError.message);
      console.error('🔍 ERROR DETAILS:', JSON.stringify(callError));
      throw new Error(`Call insert failed: ${callError.message}`);
    }
    
    if (!callRecord) {
      console.error('❌ ERROR: No call record returned after insert');
      throw new Error('No call record returned after insert');
    }
    
    console.log('✅ SUCCESS: Call record created with ID:', callRecord.id);
    
    // NEW STEP 5: Send SMS notification directly if enabled
    if (userSettings.enable_sms_notifications && userSettings.sms_notification_phone_number) {
      console.log('🔄 STEP 5: Sending SMS notification');
      try {
        // Format message
        const message = formatSmsMessage({
          ...callData,
          id: callRecord.id
        });
        
        // Send SMS
        const smsResult = await sendTwilioSms(
          callData.cheslin_phone_number,
          userSettings.sms_notification_phone_number,
          message
        );
        
        console.log('✅ SUCCESS: SMS notification sent with SID:', smsResult.sid);
      } catch (smsError) {
        // Log but don't fail the whole process
        console.error('⚠️ WARNING: Failed to send SMS notification:', smsError.message);
      }
    } else {
      console.log('ℹ️ INFO: SMS notifications not enabled for this user, skipping');
    }
    
    // NEW STEP: Send Email Notification
    if (userSettings.enable_email_notifications && userSettings.notification_email) {
      console.log('🔄 STEP 6: Sending Email notification');
      try {
        const resend = new Resend(Deno.env.get("RESEND_API_KEY"));
        
        // Format email message
        const emailMessage = `
          <h1>New Call Received</h1>
          <p>A new call was received to your Cheslin phone number.</p>
          <ul>
            <li><strong>Call From:</strong> ${callData.from_number}</li>
            <li><strong>Call Length:</strong> ${callData.call_length} minutes</li>
            <li><strong>Call Summary:</strong> ${callData.summary || 'No summary available'}</li>
          </ul>
          <p>View full details in your Cheslin dashboard.</p>
        `;
        
        const emailResult = await resend.emails.send({
          from: "Cheslin Notifications <notifications@usecheslin.com>",
          to: [userSettings.notification_email],
          subject: "New Call Notification",
          html: emailMessage
        });
        
        console.log('✅ SUCCESS: Email notification sent', emailResult);
      } catch (emailError) {
        console.error('⚠️ WARNING: Failed to send email notification:', emailError);
        // We won't throw an error here to ensure the overall webhook processing continues
      }
    }
    
    // STEP 6: Mark webhook as processed
    console.log('🔄 STEP 6: Marking webhook as processed');
    const { error: updateError } = await supabase
      .from('webhook_calls')
      .update({ processed: true })
      .eq('id', webhookRecord.id);
    
    if (updateError) {
      console.warn('⚠️ WARNING: Could not mark webhook as processed:', updateError.message);
    } else {
      console.log('✅ SUCCESS: Webhook marked as processed');
    }
    
    // STEP 5: Verify records exist by querying them back
    console.log('🔄 STEP 5: Verifying records exist');
    
    const { data: webhookVerify, error: webhookVerifyError } = await supabase
      .from('webhook_calls')
      .select('id, processed')
      .eq('id', webhookRecord.id)
      .single();
    
    if (webhookVerifyError || !webhookVerify) {
      console.warn('⚠️ WARNING: Could not verify webhook record');
    } else {
      console.log('✅ VERIFICATION: Webhook record exists:', webhookVerify);
    }
    
    const { data: callVerify, error: callVerifyError } = await supabase
      .from('calls')
      .select('id, call_id')
      .eq('id', callRecord.id)
      .single();
    
    if (callVerifyError || !callVerify) {
      console.warn('⚠️ WARNING: Could not verify call record');
    } else {
      console.log('✅ VERIFICATION: Call record exists:', callVerify);
    }
    
    return {
      success: true,
      webhook_id: webhookRecord.id,
      call_record_id: callRecord.id
    };
  } catch (error) {
    console.error('❌ CRITICAL ERROR:', error.message);
    console.error('Stack trace:', error.stack);
    
    return {
      success: false,
      error: error.message,
      stack: error.stack
    };
  }
}
