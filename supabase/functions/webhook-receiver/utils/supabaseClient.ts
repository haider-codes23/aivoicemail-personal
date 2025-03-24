
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

// Initialize Supabase client
export function createSupabaseClient() {
  const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
  const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
  
  console.log(`Creating Supabase client with URL: ${supabaseUrl ? '[URL SET]' : '[URL MISSING]'}`);
  console.log(`Service key available: ${supabaseServiceKey ? 'Yes' : 'No'}`);
  
  if (!supabaseUrl || !supabaseServiceKey) {
    console.error('Missing Supabase credentials');
    throw new Error('Missing Supabase credentials');
  }
  
  const client = createClient(supabaseUrl, supabaseServiceKey);
  console.log('Supabase client created successfully');
  return client;
}
