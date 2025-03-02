
import { createSupabaseClient } from "../utils/supabaseClient.ts";

export interface ExtensionResult {
  success: boolean;
  message: string;
  extensionData?: any;
  callReportingData?: any;
  smsNotificationData?: any;
  error?: string;
}

export async function updateHttpExtension(): Promise<ExtensionResult> {
  try {
    const supabaseClient = createSupabaseClient();
    console.log("Starting HTTP extension update process");

    // First, create the HTTP extension
    const { data: extensionData, error: extensionError } = await supabaseClient
      .rpc('create_http_extension');
    
    if (extensionError) {
      console.error("Error creating HTTP extension:", extensionError);
      throw extensionError;
    }
    
    console.log("HTTP extension created or verified:", extensionData);

    // Update the functions to use the HTTP extension properly
    const { data: callReportingData, error: callReportingError } = await supabaseClient
      .rpc('create_report_call_trigger');
    
    if (callReportingError) {
      console.error("Error recreating call reporting trigger:", callReportingError);
      throw callReportingError;
    }
    
    console.log("Call reporting trigger updated:", callReportingData);

    // Update the SMS notification trigger
    const { data: smsNotificationData, error: smsNotificationError } = await supabaseClient
      .rpc('create_sms_notification_trigger');
    
    if (smsNotificationError) {
      console.error("Error recreating SMS notification trigger:", smsNotificationError);
      throw smsNotificationError;
    }
    
    console.log("SMS notification trigger updated:", smsNotificationData);

    return {
      success: true,
      message: "HTTP extension and dependent triggers updated successfully",
      extensionData,
      callReportingData,
      smsNotificationData
    };
  } catch (error) {
    console.error("Error in extension service:", error);
    return {
      success: false,
      message: "Failed to update HTTP extension",
      error: error.message
    };
  }
}
