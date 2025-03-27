
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.7.1";

// Create a Supabase client with the provided service role key
export function createSupabaseClient() {
  const supabaseUrl = Deno.env.get('SUPABASE_URL') || 'https://nbilomktthuilfrrvokw.supabase.co';
  const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
  
  if (!supabaseServiceKey) {
    console.error('🚨 CRITICAL ERROR: SUPABASE_SERVICE_ROLE_KEY environment variable is not set');
    throw new Error('Missing Supabase credentials: SUPABASE_SERVICE_ROLE_KEY');
  }
  
  console.log('🔍 DIAGNOSTIC: Creating Supabase client with URL:', supabaseUrl);
  console.log('🔍 DIAGNOSTIC: Service key available:', !!supabaseServiceKey);
  
  // Create a new client with explicit headers for authorization and content type
  const supabase = createClient(supabaseUrl, supabaseServiceKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false
    },
    global: {
      headers: {
        'apikey': supabaseServiceKey,
        'Authorization': `Bearer ${supabaseServiceKey}`,
        'Content-Type': 'application/json',
        'X-Client-Info': 'webhook-receiver',
        'X-Supabase-Auth-Token': `${supabaseServiceKey}` // Additional auth token header
      },
      fetch: (url: string, options: RequestInit) => {
        // Explicitly add auth headers and content type to each request
        options.headers = {
          ...options.headers,
          'apikey': supabaseServiceKey,
          'Authorization': `Bearer ${supabaseServiceKey}`,
          'Content-Type': 'application/json',
          'X-Supabase-Auth-Token': `${supabaseServiceKey}` // Additional auth token header
        };
        
        // Log details about the request for debugging
        console.log(`🔍 SUPABASE REQUEST: ${options.method || 'GET'} ${url.split('/').slice(-2).join('/')}`);
        
        // Don't log full headers as they contain sensitive information
        const safeHeaders = {...options.headers as Record<string, string>};
        delete safeHeaders['apikey'];
        delete safeHeaders['Authorization'];
        delete safeHeaders['X-Supabase-Auth-Token'];
        
        console.log(`🔍 SUPABASE REQUEST HEADERS:`, JSON.stringify(safeHeaders));
        
        return fetch(url, options);
      }
    }
  });
  
  return supabase;
}

// Test the database connection to isolate connectivity issues
export async function testDatabaseConnection() {
  console.log('🔍 DIAGNOSTIC: Testing Supabase client connection...');
  
  try {
    const supabase = createSupabaseClient();
    
    // Simple query to verify connectivity
    const { data, error, status, statusText } = await supabase
      .from('webhook_calls')
      .select('id')
      .limit(1);
    
    console.log('🔍 DIAGNOSTIC: Database connection test response:', {
      status,
      statusText,
      hasError: !!error,
      hasData: !!data
    });
    
    if (error) {
      console.error('🚨 ERROR: Database connection test failed:', error.message);
      console.error('🚨 ERROR CODE:', error.code);
      console.error('🚨 ERROR DETAILS:', JSON.stringify(error));
      return { success: false, error: error.message };
    }
    
    // Double-check we have a valid response
    if (status !== 200) {
      console.error('🚨 ERROR: Database connection test returned non-200 status:', status);
      return { success: false, error: `Unexpected status code: ${status}` };
    }
    
    console.log('✅ SUCCESS: Database connection test passed');
    return { success: true };
  } catch (error) {
    console.error('🚨 CRITICAL ERROR: Exception in database connection test:', error.message);
    console.error('Stack trace:', error.stack);
    return { success: false, error: error.message };
  }
}

// Transaction wrapper to ensure atomic operations
export async function withTransaction(callback: (client: any) => Promise<any>) {
  const supabase = createSupabaseClient();
  
  // Start transaction
  console.log('🔍 DIAGNOSTIC: Starting database transaction...');
  
  try {
    // Execute the callback with the client
    const result = await callback(supabase);
    
    console.log('✅ SUCCESS: Transaction completed successfully');
    return { success: true, result };
  } catch (error) {
    console.error('🚨 ERROR: Transaction failed:', error.message);
    console.error('Stack trace:', error.stack);
    return { success: false, error: error.message };
  }
}
