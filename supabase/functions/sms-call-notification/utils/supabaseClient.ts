
// Import from Deno's module registry using the proper URL format
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.7.1';

export function createSupabaseClient() {
  const supabaseUrl = Deno.env.get('SUPABASE_URL') || 'https://nbilomktthuilfrrvokw.supabase.co';
  const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
  
  if (!supabaseServiceKey) {
    console.error('Supabase service role key not found in environment variables');
    throw new Error('Supabase configuration missing');
  }
  
  // Create client with explicit headers to ensure authentication works
  const client = createClient(supabaseUrl, supabaseServiceKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false
    },
    global: {
      headers: {
        'apikey': supabaseServiceKey,
        'Authorization': `Bearer ${supabaseServiceKey}`,
        'Content-Type': 'application/json',
        'X-Client-Info': 'sms-call-notification'
      },
      fetch: (url: string, options: RequestInit) => {
        // Ensure headers are properly applied to each request
        options.headers = {
          ...options.headers,
          'apikey': supabaseServiceKey,
          'Authorization': `Bearer ${supabaseServiceKey}`,
          'Content-Type': 'application/json',
        };
        
        console.log(`SUPABASE REQUEST: ${options.method || 'GET'} ${url.split('/').slice(-2).join('/')}`);
        return fetch(url, options);
      }
    }
  });
  
  return client;
}
