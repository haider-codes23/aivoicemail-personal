
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

// Initialize Supabase client
export function createSupabaseClient() {
  // Getting environment variables properly in Deno
  const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
  const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
  
  console.log('🔍 DIAGNOSTIC: Creating Supabase client');
  console.log(`🔍 DIAGNOSTIC: URL available: ${supabaseUrl ? 'Yes' : 'No'}`);
  console.log(`🔍 DIAGNOSTIC: Service key available: ${supabaseServiceKey ? 'Yes' : 'No'}`);
  
  // Always use the hardcoded URL as fallback
  const finalUrl = supabaseUrl || 'https://nbilomktthuilfrrvokw.supabase.co';
  
  if (!supabaseServiceKey) {
    console.error('🚨 CRITICAL ERROR: Missing Supabase service role key');
    throw new Error('Missing Supabase service role key');
  }
  
  console.log(`🔍 DIAGNOSTIC: Using URL: ${finalUrl}`);
  return createClientWithOptions(finalUrl, supabaseServiceKey);
}

// Create client with timeout options to avoid hanging connections
function createClientWithOptions(url: string, key: string) {
  try {
    console.log('🔍 DIAGNOSTIC: Creating Supabase client with explicit options');
    
    // Force set timeout options to avoid hanging connections
    const options = {
      auth: {
        persistSession: false,
        autoRefreshToken: false
      },
      global: {
        headers: {
          'apikey': key,
          'Authorization': `Bearer ${key}`,
          'X-Client-Info': 'webhook-receiver'
        },
        fetch: (url: string, options: RequestInit) => {
          // Add timeout to all fetch requests
          const timeoutController = new AbortController();
          const { signal } = timeoutController;

          // Set 30 second timeout for all requests
          const timeout = setTimeout(() => timeoutController.abort(), 30000);
          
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
