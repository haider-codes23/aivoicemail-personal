
// Parse and extract data from the webhook request
export async function parseWebhookPayload(req: Request): Promise<any> {
  console.log('🔍 DIAGNOSTIC [parseWebhookPayload]: Starting webhook payload parsing');
  console.log('🔍 TIMESTAMP:', new Date().toISOString());
  
  try {
    // Extract content type and log it
    const contentType = req.headers.get('content-type') || '';
    console.log(`🔍 DIAGNOSTIC: Content-Type: ${contentType}`);
    
    // Get the raw request body text for detailed logging
    const rawBody = await req.text();
    console.log(`🔍 DIAGNOSTIC: Raw body length: ${rawBody.length} characters`);
    
    // Log a safe preview of the body
    const bodyPreview = rawBody.length > 1000 
      ? `${rawBody.substring(0, 1000)}...` 
      : rawBody;
    console.log(`🔍 DIAGNOSTIC: Raw body preview: ${bodyPreview}`);
    
    try {
      // Try to parse as JSON with detailed error handling
      console.log('🔍 DIAGNOSTIC: Attempting to parse body as JSON');
      const parsedData = JSON.parse(rawBody);
      console.log('✅ SUCCESS: Successfully parsed request body as JSON');
      console.log('📊 PARSED DATA KEYS:', Object.keys(parsedData));
      
      // Validate basic structure
      if (!parsedData || typeof parsedData !== 'object') {
        console.error('🚨 ERROR: Parsed data is not an object:', typeof parsedData);
        throw new Error('Invalid JSON: Not an object');
      }
      
      return parsedData;
    } catch (parseError) {
      console.error('🚨 ERROR: JSON parsing failed:', parseError.message);
      console.error('🔬 PARSE ERROR TYPE:', parseError.constructor.name);
      
      // Try alternative parsing methods based on content type
      if (contentType.includes('form')) {
        console.log('🔍 DIAGNOSTIC: Attempting to parse as form data');
        try {
          const formData = new URLSearchParams(rawBody);
          const formObject = Object.fromEntries(formData);
          console.log('✅ SUCCESS: Parsed request body as form data');
          console.log('📊 FORM DATA KEYS:', Object.keys(formObject));
          return formObject;
        } catch (formError) {
          console.error('🚨 ERROR: Form data parsing failed:', formError.message);
          throw new Error(`Failed to parse request body as form data: ${formError.message}`);
        }
      }
      
      throw new Error(`Failed to parse request body: ${parseError.message}`);
    }
  } catch (error) {
    console.error('🚨 CRITICAL ERROR: Exception in parseWebhookPayload:', error.message);
    console.error('Stack trace:', error.stack);
    throw error;
  }
}
