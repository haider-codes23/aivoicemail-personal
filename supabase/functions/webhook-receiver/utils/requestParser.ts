
/**
 * Utilities for parsing incoming webhook requests
 */

/**
 * Parse the webhook payload from a request
 */
export async function parseWebhookPayload(req: Request) {
  console.log('🔍 DIAGNOSTIC: Parsing webhook payload from request');
  console.log('🔍 DIAGNOSTIC: Request content-type:', req.headers.get('content-type'));
  
  try {
    // Check if we have the correct content type for JSON parsing
    const contentType = req.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
      console.warn('⚠️ WARNING: Request Content-Type is not application/json:', contentType);
      console.log('🔍 DIAGNOSTIC: Will attempt to parse JSON anyway');
    }
    
    const text = await req.text();
    console.log('🔍 DIAGNOSTIC: Raw request body:', text.substring(0, 500) + (text.length > 500 ? '...' : ''));
    
    try {
      const webhookData = JSON.parse(text);
      console.log('🔍 DIAGNOSTIC: Successfully parsed JSON webhook payload');
      
      const webhookPreview = { ...webhookData };
      // Remove large fields for log preview
      delete webhookPreview.transcript;
      delete webhookPreview.concatenated_transcript;
      delete webhookPreview.summary;
      console.log('🔍 DIAGNOSTIC: Webhook payload preview:', JSON.stringify(webhookPreview).substring(0, 500) + '...');
      
      return webhookData;
    } catch (jsonError) {
      console.error('🚨 ERROR: Failed to parse JSON:', jsonError.message);
      console.log('🔍 DIAGNOSTIC: First 100 chars of payload:', text.substring(0, 100));
      throw new Error(`Invalid JSON in request body: ${jsonError.message}`);
    }
  } catch (parseError) {
    console.error('🚨 CRITICAL ERROR: Failed to parse webhook payload:', parseError);
    throw parseError;
  }
}

