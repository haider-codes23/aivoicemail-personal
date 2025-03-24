
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

// Initialize Supabase client
export function createSupabaseClient() {
  const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
  const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
  
  console.log('🔍 DIAGNOSTIC: Creating Supabase client');
  console.log(`🔍 DIAGNOSTIC: URL available: ${supabaseUrl ? 'Yes' : 'No'}`);
  console.log(`🔍 DIAGNOSTIC: Service key available: ${supabaseServiceKey ? 'Yes' : 'No'}`);
  
  if (!supabaseUrl || !supabaseServiceKey) {
    console.error('🚨 CRITICAL ERROR: Missing Supabase credentials');
    console.error(`🚨 CRITICAL ERROR: URL: ${supabaseUrl ? '[MASKED]' : '[MISSING]'}`);
    console.error(`🚨 CRITICAL ERROR: Key: ${supabaseServiceKey ? '[PRESENT]' : '[MISSING]'}`);
    throw new Error('Missing Supabase credentials');
  }
  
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
    
    const client = createClient(supabaseUrl, supabaseServiceKey, options);
    console.log('✅ SUCCESS: Supabase client created successfully');
    return client;
  } catch (error) {
    console.error('🚨 CRITICAL ERROR: Failed to create Supabase client:', error.message);
    console.error('Stack trace:', error.stack);
    throw error;
  }
}
