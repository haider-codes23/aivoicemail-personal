
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

// Singleton instance for Supabase client
let supabaseClientInstance = null;

// Initialize Supabase client with improved implementation
export function createSupabaseClient() {
  // Return existing instance if already created
  if (supabaseClientInstance) {
    console.log('🔍 DIAGNOSTIC: Reusing existing Supabase client instance');
    return supabaseClientInstance;
  }
  
  // Getting environment variables properly in Deno
  const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
  const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
  
  console.log('🔍 DIAGNOSTIC: Creating new Supabase client');
  console.log(`🔍 DIAGNOSTIC: URL available: ${supabaseUrl ? 'Yes' : 'No'}`);
  console.log(`🔍 DIAGNOSTIC: Service key available: ${supabaseServiceKey ? 'Yes (Length: ' + supabaseServiceKey.length + ')' : 'No'}`);
  console.log(`🔍 DIAGNOSTIC: Service key prefix: ${supabaseServiceKey ? supabaseServiceKey.substring(0, 5) + '...' : 'N/A'}`);
  
  // Use hardcoded URL as fallback
  const finalUrl = supabaseUrl || 'https://nbilomktthuilfrrvokw.supabase.co';
  console.log('🔍 DIAGNOSTIC: Using Supabase URL:', finalUrl);
  
  if (!supabaseServiceKey) {
    console.error('🚨 CRITICAL ERROR: Missing Supabase service role key');
    throw new Error('Missing Supabase service role key');
  }
  
  try {
    // Verify environment before creating client
    console.log('🔍 ENVIRONMENT CHECK: Deno version =', Deno.version ? JSON.stringify(Deno.version) : 'unknown');
    console.log('🔍 ENVIRONMENT CHECK: Function runtime =', typeof EdgeRuntime !== 'undefined' ? 'Edge Runtime available' : 'Standard Deno');
    
    // Create client with improved error handling and logging
    supabaseClientInstance = createClient(finalUrl, supabaseServiceKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false
      },
      global: {
        headers: {
          'apikey': supabaseServiceKey,
          'Authorization': `Bearer ${supabaseServiceKey}`,
          'Content-Type': 'application/json',
          'X-Client-Info': 'webhook-receiver-diagnostic'
        },
        fetch: (url: string, options: RequestInit = {}) => {
          // Add timeout to all fetch requests
          const controller = new AbortController();
          const timeout = setTimeout(() => controller.abort(), 30000);
          
          // Add consistent logging for all requests
          const method = options.method || 'GET';
          console.log(`🔍 FETCH DEBUG [${new Date().toISOString()}]: ${method} ${url}`);
          
          // Scrub URL of sensitive info for logging
          const safeUrl = url.replace(/(?<=Bearer\s)[^\s]+/g, '***');
          console.log(`🔍 FETCH URL: ${safeUrl}`);
          
          // Log request payload for debugging if present
          if (options.body) {
            try {
              const bodyPreview = typeof options.body === 'string' 
                ? options.body.substring(0, 500) 
                : 'Non-string body';
              console.log(`🔍 FETCH DEBUG: Request body preview: ${bodyPreview}...`);
            } catch (err) {
              console.log('⚠️ WARNING: Could not log request body');
            }
          }
          
          // Log request headers for debugging
          try {
            const headersObj = options.headers ? { ...options.headers } : {};
            // Remove sensitive info from logged headers
            if (headersObj['Authorization']) headersObj['Authorization'] = 'Bearer ***';
            if (headersObj['apikey']) headersObj['apikey'] = '***';
            console.log(`🔍 FETCH DEBUG: Headers: ${JSON.stringify(headersObj)}`);
          } catch (err) {
            console.log('⚠️ WARNING: Could not log request headers');
          }
          
          // Apply consistent headers to each request
          const mergedHeaders = {
            ...options.headers,
            'apikey': supabaseServiceKey,
            'Authorization': `Bearer ${supabaseServiceKey}`,
            'Content-Type': 'application/json'
          };
          
          // Log the actual fetch operation starting
          console.log(`🔍 FETCH OPERATION [${new Date().toISOString()}]: Starting fetch to ${url.split('?')[0]}`);
          
          return fetch(url, { 
            ...options, 
            headers: mergedHeaders,
            signal: controller.signal 
          })
          .then(response => {
            // Log response status and timing
            console.log(`🔍 FETCH DEBUG [${new Date().toISOString()}]: Response status: ${response.status}`);
            
            // Clone the response to log its content without consuming it
            const clonedResponse = response.clone();
            
            // Always log response body for debugging in this diagnostic version
            clonedResponse.text().then(text => {
              try {
                const bodyPreview = text.substring(0, 1000) + (text.length > 1000 ? '...' : '');
                console.log(`🔍 FETCH RESPONSE BODY: ${bodyPreview}`);
                
                try {
                  // Try to parse as JSON to get better structure
                  const jsonBody = JSON.parse(text);
                  console.log('🔍 FETCH RESPONSE AS JSON:', JSON.stringify(jsonBody));
                } catch (parseErr) {
                  // Not JSON, already logged as text
                }
              } catch (err) {
                console.error(`🚨 FETCH ERROR: Could not read response body: ${err.message}`);
              }
            }).catch(err => {
              console.error(`🚨 FETCH ERROR: Could not clone response: ${err.message}`);
            });
            
            return response;
          })
          .catch(error => {
            console.error(`🚨 FETCH ERROR [${new Date().toISOString()}]:`, error.message);
            console.error('🚨 FETCH ERROR STACK:', error.stack);
            throw error;
          })
          .finally(() => clearTimeout(timeout));
        }
      }
    });
    
    // Test the connection immediately to verify it works
    console.log('🔍 DIAGNOSTIC: Testing Supabase client connection...');
    supabaseClientInstance.auth.getSession().then(
      () => console.log('✅ SUCCESS: Supabase client connection test passed'),
      error => console.error('⚠️ WARNING: Supabase client connection test failed:', error.message)
    );
    
    console.log('✅ SUCCESS: Supabase client created successfully');
    return supabaseClientInstance;
  } catch (error) {
    console.error('🚨 CRITICAL ERROR: Failed to create Supabase client:', error.message);
    console.error('Stack trace:', error.stack);
    console.error('Error type:', error.constructor.name);
    throw error;
  }
}

// Add a helper to test database connectivity explicitly
export async function testDatabaseConnection() {
  const supabase = createSupabaseClient();
  try {
    console.log('🔍 DIAGNOSTIC: Testing direct database connectivity...');
    
    // Try a simple query that should always work
    const { data, error } = await supabase
      .from('webhook_calls')
      .select('id')
      .limit(1);
    
    if (error) {
      console.error('🚨 ERROR: Database connectivity test failed:', error.message);
      console.error('🔬 ERROR DETAILS:', JSON.stringify(error));
      return { success: false, error: error.message, details: error };
    }
    
    console.log('✅ SUCCESS: Database connectivity test passed');
    console.log('📊 TEST QUERY RESULT:', JSON.stringify(data));
    
    return { success: true, data };
  } catch (error) {
    console.error('🚨 CRITICAL ERROR: Database connectivity test failed with exception:', error.message);
    console.error('Stack trace:', error.stack);
    return { success: false, error: error.message, stack: error.stack };
  }
}
