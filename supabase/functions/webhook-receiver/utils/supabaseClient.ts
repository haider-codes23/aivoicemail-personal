
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

// Initialize Supabase client
export function createSupabaseClient() {
  // Getting environment variables properly in Deno
  const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
  const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
  
  console.log('🔍 DIAGNOSTIC: Creating Supabase client');
  console.log(`🔍 DIAGNOSTIC: URL available: ${supabaseUrl ? 'Yes' : 'No'}`);
  console.log(`🔍 DIAGNOSTIC: Service key available: ${supabaseServiceKey ? 'Yes' : 'No'}`);
  
  if (!supabaseUrl || !supabaseServiceKey) {
    // Add more detailed logging about environment variables
    console.error('🚨 CRITICAL ERROR: Missing Supabase credentials');
    console.error(`🚨 CRITICAL ERROR: URL: ${supabaseUrl ? '[MASKED]' : '[MISSING]'}`);
    console.error(`🚨 CRITICAL ERROR: Key: ${supabaseServiceKey ? '[PRESENT]' : '[MISSING]'}`);
    
    // Try fallback to hardcoded URL (only for URL, never for key)
    const fallbackUrl = 'https://nbilomktthuilfrrvokw.supabase.co';
    console.log(`🔍 DIAGNOSTIC: Attempting fallback to hardcoded URL: ${fallbackUrl}`);
    
    // Only use the hardcoded URL if the key is available
    if (supabaseServiceKey && !supabaseUrl) {
      console.log('✅ SUCCESS: Using fallback URL with available service key');
      return createClientWithOptions(fallbackUrl, supabaseServiceKey);
    }
    
    throw new Error('Missing Supabase credentials');
  }
  
  return createClientWithOptions(supabaseUrl, supabaseServiceKey);
}

// Create client with timeout options to avoid hanging connections
function createClientWithOptions(url: string, key: string) {
  try {
    // Force set timeout options to avoid hanging connections
    const options = {
      auth: {
        persistSession: false,
        autoRefreshToken: false
      },
      global: {
        fetch: (url: string, options: RequestInit) => {
          // Add timeout to all fetch requests
          const timeoutController = new AbortController();
          const { signal } = timeoutController;

          // Set 30 second timeout for all requests
          const timeout = setTimeout(() => timeoutController.abort(), 30000);
          
          // Add the X-Client-Info header
          options.headers = {
            ...options.headers,
            'X-Client-Info': 'webhook-receiver'
          };
          
          return fetch(url, { ...options, signal })
            .finally(() => clearTimeout(timeout));
        }
      }
    };
    
    const client = createClient(url, key, options);
    console.log('✅ SUCCESS: Supabase client created successfully');
    return client;
  } catch (error) {
    console.error('🚨 CRITICAL ERROR: Failed to create Supabase client:', error.message);
    console.error('Stack trace:', error.stack);
    throw error;
  }
}
