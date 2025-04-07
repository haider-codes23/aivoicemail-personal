// Base64 encode utility for Twilio auth
function base64Encode(str: string): string {
    return btoa(str);
  }
  
  // Format the SMS message with call details
  export function formatSmsMessage(callData: any): string {
    let message = `New call received from ${callData.from_number || 'Unknown'}.`;
    
    if (callData.call_length) {
      const callLengthMinutes = Math.round(callData.call_length / 60);
      message += ` Call duration: ${callLengthMinutes} min.`;
    }
    
    return message;
  }
  
  // Send SMS via Twilio API directly
  export async function sendTwilioSms(
    fromPhoneNumber: string, 
    toPhoneNumber: string, 
    messageBody: string
  ): Promise<any> {
    console.log('🔄 Preparing to send SMS notification');
    console.log('📱 From:', fromPhoneNumber);
    console.log('📱 To:', toPhoneNumber);
    console.log('💬 Message:', messageBody);
    
    const accountSid = Deno.env.get('TWILIO_ACCOUNT_SID');
    const authToken = Deno.env.get('TWILIO_AUTH_TOKEN');
    
    if (!accountSid || !authToken) {
      console.error('❌ ERROR: Twilio credentials not found');
      throw new Error('Twilio credentials not configured');
    }
    
    const twilioApiUrl = `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`;
    const authHeader = `Basic ${base64Encode(`${accountSid}:${authToken}`)}`;
    
    const formData = new URLSearchParams();
    formData.append('Body', messageBody);
    formData.append('To', toPhoneNumber);
    formData.append('From', fromPhoneNumber);
    
    try {
      const response = await fetch(twilioApiUrl, {
        method: 'POST',
        headers: {
          'Authorization': authHeader,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: formData.toString(),
      });
      
      const responseText = await response.text();
      
      let parsedResponse;
      try {
        parsedResponse = JSON.parse(responseText);
      } catch (parseError) {
        console.error('❌ ERROR: Invalid Twilio response:', responseText);
        throw new Error(`Invalid Twilio response: ${responseText}`);
      }
      
      if (!response.ok) {
        throw new Error(`Twilio API error: ${parsedResponse.message || responseText}`);
      }
      
      console.log('✅ SUCCESS: SMS sent successfully with SID:', parsedResponse.sid);
      return parsedResponse;
    } catch (error) {
      console.error('❌ ERROR: Failed to send SMS:', error.message);
      throw error;
    }
  }