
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
    // Create client with simplified headers and fetch implementation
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
          // Add timeout to all fetch requests - simplified
          const controller = new AbortController();
          const timeout = setTimeout(() => controller.abort(), 30000);
          
          console.log(`🔍 FETCH: ${options.method || 'GET'} ${url}`);
          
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
            // Log response status - reduced verbosity
            console.log(`🔍 FETCH: Response status: ${response.status}`);
            
            // Only log errors for non-OK responses
            if (!response.ok) {
              console.error(`🚨 FETCH ERROR: Response not OK (${response.status})`);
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
