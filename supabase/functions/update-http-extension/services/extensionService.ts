
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.38.4";

// Get environment variables
const supabaseUrl = Deno.env.get("SUPABASE_URL") || "";
const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";

// Initialize Supabase client with service role key
const supabase = createClient(supabaseUrl, supabaseKey);

export async function createHttpExtension() {
  try {
    // Call the RPC function to create the HTTP extension
    const { data, error } = await supabase.rpc("create_http_extension");
    
    if (error) {
      console.error("Error creating HTTP extension via RPC:", error);
      throw error;
    }
    
    return data;
  } catch (error) {
    console.error("Error in createHttpExtension function:", error);
    throw error;
  }
}
