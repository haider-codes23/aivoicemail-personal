import { useState } from "react";
import { Button } from "@/components/ui/button";
import { RefreshCw, Play, MessageSquareText, Activity } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { UserSettings } from "@/types/ai-config";

interface HttpExtensionResponse {
  success: boolean;
  message: string;
  result?: any;
}

interface SmsNotificationTriggerResponse {
  success: boolean;
  message: string;
  extension_exists?: boolean;
}

interface AdminControlsProps {
  userSettings: UserSettings | null;
}

export function AdminControls({ userSettings }: AdminControlsProps) {
  const [isHttpUpdateLoading, setIsHttpUpdateLoading] = useState(false);
  const [isSmsNotificationLoading, setIsSmsNotificationLoading] = useState(false);
  const [isTestSmsLoading, setIsTestSmsLoading] = useState(false);
  const [isTestHttpExtensionLoading, setIsTestHttpExtensionLoading] = useState(false);

  const runUpdateHttpExtension = async () => {
    setIsHttpUpdateLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("update-http-extension");
      
      if (error) {
        console.error("Error updating HTTP extension:", error);
        toast.error("Failed to update HTTP extension");
        return;
      }
      
      console.log("HTTP extension update response:", data);
      toast.success("HTTP extension updated successfully");
    } catch (error) {
      console.error("Error invoking update-http-extension:", error);
      toast.error("Failed to update HTTP extension");
    } finally {
      setIsHttpUpdateLoading(false);
    }
  };

  const runCreateSmsNotificationTrigger = async () => {
    setIsSmsNotificationLoading(true);
    try {
      // Call the edge function directly for better error handling
      const { data, error } = await supabase.functions.invoke("create-sms-notification-trigger");
      
      if (error) {
        console.error("Error creating SMS notification trigger:", error);
        toast.error(`Failed to create SMS notification trigger: ${error.message}`);
        return;
      }
      
      console.log("SMS notification trigger response:", data);
      
      if (data && typeof data === 'object' && 'success' in data) {
        if (data.success) {
          toast.success("SMS notification trigger created successfully");
        } else {
          toast.error(`Failed to create SMS notification trigger: ${data.error || data.message || 'Unknown error'}`);
        }
      } else {
        toast.error("Invalid response format from server");
        console.error("Invalid response format:", data);
      }
    } catch (error) {
      console.error("Error creating SMS notification trigger:", error);
      toast.error("Failed to create SMS notification trigger");
    } finally {
      setIsSmsNotificationLoading(false);
    }
  };

  const runTestHttpExtension = async () => {
    setIsTestHttpExtensionLoading(true);
    try {
      const { data, error } = await supabase.rpc("test_http_extension");
      
      if (error) {
        console.error("Error testing HTTP extension:", error);
        toast.error(`Failed to test HTTP extension: ${error.message}`);
        return;
      }
      
      console.log("HTTP extension test response:", data);
      
      if (data && typeof data === 'object' && 'success' in data) {
        // Use type assertion with 'as unknown' first to avoid TypeScript error
        const response = data as unknown as HttpExtensionResponse;
        if (response.success) {
          toast.success("HTTP extension is working properly");
        } else {
          toast.error(`HTTP extension test failed: ${response.message}`);
        }
      } else {
        toast.error("Invalid response format from server");
        console.error("Invalid response format:", data);
      }
    } catch (error) {
      console.error("Error testing HTTP extension:", error);
      toast.error("Failed to test HTTP extension");
    } finally {
      setIsTestHttpExtensionLoading(false);
    }
  };

  const runTestSmsNotification = async () => {
    if (!userSettings?.cheslin_phone_number || !userSettings?.sms_notification_phone_number) {
      toast.error("Both Cheslin number and SMS notification number must be set");
      return;
    }
    
    setIsTestSmsLoading(true);
    try {
      // Create a mock call record that resembles a real call from the database
      const mockCallRecord = {
        id: "test-call-" + Date.now(),
        user_id: userSettings.user_id || "",
        cheslin_phone_number: userSettings.cheslin_phone_number,
        from_number: "+1234567890", // Mock caller number
        call_length: 1.5, // Mock call duration in minutes
        transcript: "This is a test transcript.",
        summary: "This is a test summary.",
        reservation_success: false,
        created_at: new Date().toISOString()
      };
      
      console.log("Sending test SMS with payload:", {
        record: mockCallRecord,
        notification_phone: userSettings.sms_notification_phone_number
      });
      
      // Format the payload exactly like our CallRow component does
      const { data, error } = await supabase.functions.invoke("sms-call-notification", {
        body: {
          record: mockCallRecord,
          notification_phone: userSettings.sms_notification_phone_number
        }
      });
      
      if (error) {
        console.error("Error testing SMS notification:", error);
        toast.error(`Failed to send test SMS: ${error.message}`);
        return;
      }
      
      console.log("SMS test response:", data);
      
      if (data.success) {
        toast.success("Test SMS sent successfully");
      } else {
        toast.error(`Failed to send test SMS: ${data.error || data.result?.error || 'Unknown error'}`);
      }
    } catch (error) {
      console.error("Error invoking test-sms-notification:", error);
      toast.error(`Failed to send test SMS: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsTestSmsLoading(false);
    }
  };

  return (
    <div className="px-2 bg-slate-50 p-4 rounded-lg border border-slate-200">
      <h3 className="text-sm font-semibold mb-3">Temporary Admin Controls</h3>
      <div className="flex flex-col sm:flex-row gap-2 flex-wrap">
        <Button 
          onClick={runUpdateHttpExtension} 
          disabled={isHttpUpdateLoading}
          variant="outline"
          className="w-full sm:w-auto"
        >
          <RefreshCw className={`mr-2 h-4 w-4 ${isHttpUpdateLoading ? "animate-spin" : ""}`} />
          {isHttpUpdateLoading ? "Updating..." : "Update HTTP Extension"}
        </Button>
        <Button 
          onClick={runCreateSmsNotificationTrigger} 
          disabled={isSmsNotificationLoading}
          variant="outline"
          className="w-full sm:w-auto"
        >
          <Play className="mr-2 h-4 w-4" />
          {isSmsNotificationLoading ? "Creating..." : "Create SMS Notification Trigger"}
        </Button>
        <Button 
          onClick={runTestHttpExtension} 
          disabled={isTestHttpExtensionLoading}
          variant="outline"
          className="w-full sm:w-auto"
        >
          <Activity className="mr-2 h-4 w-4" />
          {isTestHttpExtensionLoading ? "Testing..." : "Test HTTP Extension"}
        </Button>
        <Button 
          onClick={runTestSmsNotification} 
          disabled={isTestSmsLoading || !userSettings?.cheslin_phone_number || !userSettings?.sms_notification_phone_number}
          variant="outline"
          className="w-full sm:w-auto"
        >
          <MessageSquareText className="mr-2 h-4 w-4" />
          {isTestSmsLoading ? "Sending..." : "Test SMS Notification"}
        </Button>
      </div>
      <p className="text-xs text-slate-500 mt-2">These buttons are for troubleshooting database and edge function issues.</p>
    </div>
  );
}
