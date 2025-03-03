
import { supabaseAdmin } from "../utils/supabaseClient.ts";

export async function createHttpExtension() {
  try {
    // Run a SQL query to create the HTTP extension
    const { data, error } = await supabaseAdmin.rpc('create_http_extension');
    
    if (error) {
      console.error("Error creating HTTP extension:", error);
      throw error;
    }
    
    console.log("HTTP extension created successfully:", data);
    return { success: true, message: "HTTP extension created successfully", details: data };
  } catch (error) {
    console.error("Error creating HTTP extension:", error);
    throw error;
  }
}
