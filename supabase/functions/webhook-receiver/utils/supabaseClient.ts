
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.23.0';

export function createSupabaseClient(url?: string, key?: string) {
  const supabaseUrl = url || Deno.env.get('SUPABASE_URL') || '';
  const supabaseKey = key || Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
  
  // Log diagnostics (without revealing secrets)
  console.log('🔍 DIAGNOSTIC: Creating Supabase client with URL:', supabaseUrl);
  console.log('🔍 DIAGNOSTIC: Service key available:', !!supabaseKey);
  
  // Create client with service role and detailed logging
  return createClient(supabaseUrl, supabaseKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
    global: {
      headers: {
        'X-Supabase-Role': 'service_role', // This is crucial for RLS bypass with the service role
        'X-Client-Info': 'webhook-receiver'
      }
    },
    db: {
      schema: 'public',
    },
    // Disable auto-refresh to prevent implicit transaction rollbacks
    realtime: {
      params: {
        eventsPerSecond: 0
      }
    }
  });
}

// Test connection by attempting a simple query
export async function testDatabaseConnection() {
  try {
    console.log('🔍 DIAGNOSTIC: Testing Supabase client connection...');
    
    const supabase = createSupabaseClient();
    
    // Test connection by fetching a single record from webhook_calls
    const { data, error, status, statusText } = await supabase
      .from('webhook_calls')
      .select('id')
      .limit(1);
    
    // Detailed diagnostic response
    const response = {
      success: !error && status === 200,
      error: error ? `${error.message} (${error.code})` : null,
      status,
      statusText,
      hasData: !!data,
      hasError: !!error
    };
    
    console.log('🔍 DIAGNOSTIC: Database connection test response:', response);
    
    if (response.success) {
      console.log('✅ SUCCESS: Database connection test passed');
    } else {
      console.error('🚨 ERROR: Database connection test failed:', response.error);
    }
    
    return response;
  } catch (err) {
    console.error('🚨 CRITICAL ERROR: Database connection test exception:', err.message);
    return {
      success: false,
      error: `Exception: ${err.message}`,
      stack: err.stack
    };
  }
}
