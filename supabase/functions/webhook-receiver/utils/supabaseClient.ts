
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
  console.log(`🔍 DIAGNOSTIC: Service key available: ${supabaseServiceKey ? 'Yes' : 'No'}`);
  
  // Use hardcoded URL as fallback
  const finalUrl = supabaseUrl || 'https://nbilomktthuilfrrvokw.supabase.co';
  
  if (!supabaseServiceKey) {
    console.error('🚨 CRITICAL ERROR: Missing Supabase service role key');
    throw new Error('Missing Supabase service role key');
  }
  
  try {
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
          'X-Client-Info': 'webhook-receiver'
        },
        fetch: (url: string, options: RequestInit = {}) => {
          // Add timeout to all fetch requests
          const controller = new AbortController();
          const timeout = setTimeout(() => controller.abort(), 30000);
          
          // Add consistent logging for all requests
          const method = options.method || 'GET';
          console.log(`🔍 FETCH DEBUG: ${method} ${url}`);
          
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
          
          return fetch(url, { 
            ...options, 
            headers: mergedHeaders,
            signal: controller.signal 
          })
          .then(response => {
            // Log response status
            console.log(`🔍 FETCH DEBUG: Response status: ${response.status}`);
            
            // Clone the response to log its content without consuming it
            const clonedResponse = response.clone();
            
            // Log response body for non-success responses to help debugging
            if (!response.ok) {
              clonedResponse.text().then(text => {
                try {
                  console.error(`🚨 FETCH ERROR: Response not OK (${response.status}), body: ${text.substring(0, 500)}...`);
                } catch (err) {
                  console.error(`🚨 FETCH ERROR: Response not OK (${response.status}), could not log body`);
                }
              }).catch(err => {
                console.error(`🚨 FETCH ERROR: Response not OK (${response.status}), could not read body`);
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
    return supabaseClientInstance;
  } catch (error) {
    console.error('🚨 CRITICAL ERROR: Failed to create Supabase client:', error.message);
    console.error('Stack trace:', error.stack);
    throw error;
  }
}
