
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

// Initialize Supabase client
export function createSupabaseClient() {
  // Getting environment variables properly in Deno
  const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
  const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
  
  console.log('🔍 DIAGNOSTIC: Creating Supabase client');
  console.log(`🔍 DIAGNOSTIC: URL available: ${supabaseUrl ? 'Yes' : 'No'}`);
  console.log(`🔍 DIAGNOSTIC: Service key available: ${supabaseServiceKey ? 'Yes' : 'No'}`);
  
  // Use hardcoded URL as fallback
  const finalUrl = supabaseUrl || 'https://nbilomktthuilfrrvokw.supabase.co';
  
  if (!supabaseServiceKey) {
    console.error('🚨 CRITICAL ERROR: Missing Supabase service role key');
    throw new Error('Missing Supabase service role key');
  }
  
  console.log(`🔍 DIAGNOSTIC: Using URL: ${finalUrl}`);
  
  try {
    console.log('🔍 DIAGNOSTIC: Creating Supabase client with explicit Content-Type header');
    
    // Create client with explicit headers and return a properly formatted result when using .select()
    const client = createClient(finalUrl, supabaseServiceKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false
      },
      global: {
        headers: {
          'apikey': supabaseServiceKey,
          'Authorization': `Bearer ${supabaseServiceKey}`,
          'Content-Type': 'application/json',
          'X-Client-Info': 'webhook-receiver'
        },
        fetch: (url: string, options: RequestInit = {}) => {
          // Add timeout to all fetch requests
          const timeoutController = new AbortController();
          const { signal } = timeoutController;

          // Set 30 second timeout for all requests
          const timeout = setTimeout(() => timeoutController.abort(), 30000);
          
          // Debug the request - extremely valuable for debugging
          console.log(`🔍 FETCH DEBUG: ${options.method || 'GET'} ${url}`);
          
          // Ensure headers are properly applied to each request
          const headersObj = options.headers || {};
          const mergedHeaders = {
            ...headersObj,
            'apikey': supabaseServiceKey,
            'Authorization': `Bearer ${supabaseServiceKey}`,
            'Content-Type': 'application/json', // Explicitly set Content-Type for all requests
          };
          
          // Remove Authorization from logged headers for security
          const sanitizedHeaders = { ...mergedHeaders };
          delete sanitizedHeaders['Authorization'];
          delete sanitizedHeaders['apikey'];
          
          console.log('🔍 FETCH DEBUG: Headers:', JSON.stringify(sanitizedHeaders));
          
          // If there's a body, log a preview (truncated for large payloads)
          if (options.body) {
            let bodyPreview = typeof options.body === 'string' 
              ? options.body 
              : '[Non-string body]';
              
            if (bodyPreview.length > 200) {
              bodyPreview = bodyPreview.substring(0, 200) + '...';
            }
            
            console.log('🔍 FETCH DEBUG: Request body preview:', bodyPreview);
          }
          
          return fetch(url, { 
            ...options, 
            headers: mergedHeaders,
            signal 
          })
          .then(response => {
            // Log response status
            console.log(`🔍 FETCH DEBUG: Response status: ${response.status}`);
            
            // Clone the response to log it without consuming it
            if (!response.ok) {
              console.error(`🚨 FETCH ERROR: Response not OK (${response.status})`);
              // Clone the response to read its text without consuming the original
              response.clone().text().then(text => {
                console.error('🚨 FETCH ERROR: Response body:', text.substring(0, 500));
              }).catch(err => {
                console.error('🚨 FETCH ERROR: Could not read response body:', err);
              });
            } else {
              // On successful responses, also log structure (for debugging .select() issues)
              response.clone().text().then(text => {
                try {
                  const parsed = JSON.parse(text);
                  console.log('🔍 FETCH DEBUG: Response data structure:', 
                    Object.keys(parsed).length ? Object.keys(parsed) : 'empty object');
                  
                  // Specifically check for data property
                  if (parsed.data === null) {
                    console.warn('⚠️ WARNING: Response has null data property');
                  } else if (parsed.data) {
                    console.log('🔍 FETCH DEBUG: Data property exists with', 
                      Array.isArray(parsed.data) ? `${parsed.data.length} items` : 'object');
                  }
                } catch (e) {
                  console.log('🔍 FETCH DEBUG: Response is not JSON');
                }
              }).catch(() => {
                console.log('🔍 FETCH DEBUG: Could not preview response');
              });
            }
            
            return response;
          })
          .catch(error => {
            console.error('🚨 FETCH ERROR:', error.message);
            throw error;
          })
          .finally(() => clearTimeout(timeout));
        }
      }
    });
    
    console.log('✅ SUCCESS: Supabase client created successfully');
    return client;
  } catch (error) {
    console.error('🚨 CRITICAL ERROR: Failed to create Supabase client:', error.message);
    console.error('Stack trace:', error.stack);
    throw error;
  }
}
