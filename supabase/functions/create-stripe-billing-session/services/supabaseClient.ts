
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.38.4";

export function createSupabaseClient(url: string, key: string) {
  console.log("Creating Supabase client");
  return createClient(url, key);
}
