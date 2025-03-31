
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.23.0';

export function createSupabaseClient() {
  const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
  const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
  
  if (!supabaseUrl || !supabaseKey) {
    console.error('❌ ERROR: Missing Supabase URL or service key');
    throw new Error('Supabase configuration missing');
  }
  
  console.log('🔍 Creating Supabase client with URL:', supabaseUrl);
  console.log('🔍 Service key available:', !!supabaseKey);
  
  // Create client with explicit service role permissions
  return createClient(supabaseUrl, supabaseKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
    global: {
      headers: {
        'apikey': supabaseKey,
        'Authorization': `Bearer ${supabaseKey}`,
        'Content-Type': 'application/json',
        'X-Client-Info': 'webhook-receiver'
      },
    }
  });
}
