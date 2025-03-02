
import { encode as base64Encode } from 'https://deno.land/std@0.177.0/encoding/base64.ts';
import { CallRecord, TwilioResponse } from '../types/index.ts';

// Format the SMS message with call information
export function formatSmsMessage(callRecord: CallRecord): string {
  const summary = callRecord.summary || 'No summary available';
  const fromNumber = callRecord.from_number || 'Unknown';
  
  return `New call received by Cheslin. Summary: ${summary}. Caller's number: ${fromNumber}. Full call transcript at usechesin.com/dashboard`;
}

// Get Twilio credentials from environment variables
export function getTwilioCredentials(): { accountSid: string; authToken: string } {
  const accountSid = Deno.env.get('TWILIO_ACCOUNT_SID') || '';
  const authToken = Deno.env.get('TWILIO_AUTH_TOKEN') || '';
  
  if (!accountSid || !authToken) {
    console.error('Twilio credentials not found', {
      accountSidExists: !!accountSid,
      authTokenExists: !!authToken
    });
    throw new Error('Twilio credentials not configured');
  }
  
  return { accountSid, authToken };
}

// Send the SMS using Twilio API
export async function sendTwilioSms(
  fromPhoneNumber: string, 
  toPhoneNumber: string, 
  messageBody: string, 
  credentials: { accountSid: string; authToken: string }
): Promise<TwilioResponse> {
  console.log('Preparing to send SMS with direct API call');
  console.log('From number (Cheslin):', fromPhoneNumber);
  console.log('To number (User notification):', toPhoneNumber);
  console.log('Message body:', messageBody);
  
  const { accountSid, authToken } = credentials;
  const twilioApiUrl = `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`;
  const authHeader = `Basic ${base64Encode(`${accountSid}:${authToken}`)}`;
  
  const formData = new URLSearchParams();
  formData.append('Body', messageBody);
  formData.append('To', toPhoneNumber);
  formData.append('From', fromPhoneNumber);
  
  console.log('Sending request to Twilio API:', twilioApiUrl);
  
  try {
    const response = await fetch(twilioApiUrl, {
      method: 'POST',
      headers: {
        'Authorization': authHeader,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: formData.toString(),
    });
    
    console.log('Twilio API response status:', response.status);
    
    const responseText = await response.text();
    console.log('Twilio API response text:', responseText);
    
    let parsedResponse;
    try {
      parsedResponse = JSON.parse(responseText);
    } catch (parseError) {
      console.error('Error parsing Twilio response as JSON:', parseError);
      throw new Error(`Invalid Twilio response: ${responseText}`);
    }
    
    if (!response.ok) {
      throw new Error(`Twilio API error: ${parsedResponse.message || parsedResponse.error_message || responseText || 'Unknown error'}`);
    }
    
    console.log('SMS sent successfully with SID:', parsedResponse.sid);
    return parsedResponse as TwilioResponse;
  } catch (error) {
    console.error('Error sending SMS via Twilio API:', error);
    throw error;
  }
}
