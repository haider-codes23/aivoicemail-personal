
import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useAISettings } from "@/hooks/useAISettings";
import { useUserSettings } from "@/hooks/useUserSettings";
import { ConfigTabs } from "@/components/ai-config/ConfigTabs";
import { NoPhoneNumberMessage } from "@/components/ai-config/NoPhoneNumberMessage";
import { toast } from "sonner";
import { AIConfigHeader } from "@/components/ai-config/AIConfigHeader";
import { TabContentDisplay } from "@/components/ai-config/TabContentDisplay";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { RefreshCw, Play, MessageSquareText, Activity } from "lucide-react";
import { Json } from "@/integrations/supabase/types";

// Define interfaces for our response types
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

export default function AIConfig() {
  const { user } = useAuth();
  const [selectedTab, setSelectedTab] = useState("standard");
  const [activeSystem, setActiveSystem] = useState<"standard" | "normal" | null>(null);
  const { handleToggleAI, isLoading: isToggleLoading, isPaused } = useAISettings();
  const { userSettings, refetchSettings, userId } = useUserSettings();
  const [isHttpUpdateLoading, setIsHttpUpdateLoading] = useState(false);
  const [isSmsNotificationLoading, setIsSmsNotificationLoading] = useState(false);
  const [isTestSmsLoading, setIsTestSmsLoading] = useState(false);
  const [isTestHttpExtensionLoading, setIsTestHttpExtensionLoading] = useState(false);

  useEffect(() => {
    const system = isPaused ? "normal" : "standard";
    setActiveSystem(system);
    setSelectedTab(system);
  }, [isPaused]);

  const hasPhoneNumber = !!userSettings?.cheslin_phone_number;
  
  const handleTabChange = (value: string) => {
    if (!hasPhoneNumber) {
      toast.error("Please set up your Cheslin voicemail number first to access these settings");
      return;
    }
    setSelectedTab(value);
  };

  const handleStandardActivation = async () => {
    if (!hasPhoneNumber) {
      toast.error("Please set up your Cheslin voicemail number first to access these settings");
      return;
    }
    await handleToggleAI();
  };

  const handleNormalActivation = () => {
    if (!hasPhoneNumber) {
      toast.error("Please set up your Cheslin voicemail number first to access these settings");
      return;
    }
    setActiveSystem("normal");
    setSelectedTab("normal");
  };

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
      const { data, error } = await supabase.rpc("create_sms_notification_trigger");
      
      if (error) {
        console.error("Error creating SMS notification trigger:", error);
        toast.error(`Failed to create SMS notification trigger: ${error.message}`);
        return;
      }
      
      console.log("SMS notification trigger response:", data);
      
      if (data && typeof data === 'object' && 'success' in data) {
        const response = data as SmsNotificationTriggerResponse;
        if (response.success) {
          toast.success("SMS notification trigger created successfully");
        } else {
          toast.error(`Failed to create SMS notification trigger: ${response.message}`);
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
        const response = data as HttpExtensionResponse;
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
      const { data, error } = await supabase.functions.invoke("test-sms-notification", {
        body: {
          phoneNumber: userSettings.sms_notification_phone_number,
          cheslinNumber: userSettings.cheslin_phone_number,
          message: "This is a test SMS from Cheslin"
        }
      });
      
      if (error) {
        console.error("Error testing SMS notification:", error);
        toast.error("Failed to send test SMS");
        return;
      }
      
      console.log("SMS test response:", data);
      
      if (data.success) {
        toast.success("Test SMS sent successfully");
      } else {
        toast.error(`Failed to send test SMS: ${data.result?.error || 'Unknown error'}`);
      }
    } catch (error) {
      console.error("Error invoking test-sms-notification:", error);
      toast.error("Failed to send test SMS");
    } finally {
      setIsTestSmsLoading(false);
    }
  };

  return (
    <main className="flex-1 w-full md:ml-64 p-2 md:p-8 mt-14 md:mt-0 bg-white">
      <div className="max-w-4xl mx-auto space-y-3 md:space-y-8">
        <AIConfigHeader 
          title="Settings" 
          description="Customize your AI assistant's behavior" 
        />

        {/* Temporary Admin Buttons */}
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

        {!hasPhoneNumber && <NoPhoneNumberMessage />}

        <div className="px-2">
          <ConfigTabs
            selectedTab={selectedTab}
            activeSystem={activeSystem}
            onTabChange={handleTabChange}
            disabled={!hasPhoneNumber}
          />

          <TabContentDisplay 
            selectedTab={selectedTab}
            activeSystem={activeSystem}
            hasPhoneNumber={hasPhoneNumber}
            userSettings={userSettings}
            userId={user?.id || ""}
            handleStandardActivation={handleStandardActivation}
            handleNormalActivation={handleNormalActivation}
            refetchSettings={refetchSettings}
          />
        </div>
      </div>
    </main>
  );
}
