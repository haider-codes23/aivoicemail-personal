
// Import from Deno's module registry using the proper URL format
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.7.1';

export function createSupabaseClient() {
  const supabaseUrl = Deno.env.get('SUPABASE_URL') || 'https://nbilomktthuilfrrvokw.supabase.co';
  const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
  
  if (!supabaseKey) {
    console.error('Supabase service role key not found in environment variables');
    throw new Error('Supabase configuration missing');
  }
  
  // Create with explicit headers to ensure authentication works
  return createClient(supabaseUrl, supabaseKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false
    },
    global: {
      headers: {
        'apikey': supabaseKey,
        'Authorization': `Bearer ${supabaseKey}`,
        'X-Client-Info': 'sms-call-notification'
      }
    }
  });
}
