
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
    
    // Create client with explicit auth headers and Content-Type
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
        fetch: (url: string, options: RequestInit) => {
          // Add timeout to all fetch requests
          const timeoutController = new AbortController();
          const { signal } = timeoutController;

          // Set 30 second timeout for all requests
          const timeout = setTimeout(() => timeoutController.abort(), 30000);
          
          // Ensure headers are properly applied to each request
          const headersObj = options.headers || {};
          const mergedHeaders = {
            ...headersObj,
            'apikey': supabaseServiceKey,
            'Authorization': `Bearer ${supabaseServiceKey}`,
            'Content-Type': 'application/json', // Explicitly set Content-Type for all requests
          };
          
          console.log('🔍 DIAGNOSTIC: Outgoing request headers:', JSON.stringify(Object.entries(mergedHeaders)
            .filter(([k]) => k.toLowerCase() !== 'authorization')
            .reduce((acc, [k, v]) => ({ ...acc, [k]: v }), {})));
          
          return fetch(url, { 
            ...options, 
            headers: mergedHeaders,
            signal 
          }).finally(() => clearTimeout(timeout));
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
