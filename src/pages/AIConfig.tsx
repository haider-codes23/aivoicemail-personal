
import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useAISettings } from "@/hooks/useAISettings";
import { useUserSettings } from "@/hooks/useUserSettings";
import { StandardAICard } from "@/components/ai-config/StandardAICard";
import { NormalVoicemailCard } from "@/components/ai-config/NormalVoicemailCard";
import { AdvancedAICard } from "@/components/ai-config/AdvancedAICard";
import { ConfigTabs } from "@/components/ai-config/ConfigTabs";
import { NoPhoneNumberMessage } from "@/components/ai-config/NoPhoneNumberMessage";
import { SmsNotificationsCard } from "@/components/ai-config/SmsNotificationsCard";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { Wrench, Bell } from "lucide-react";

export default function AIConfig() {
  const { user } = useAuth();
  const [selectedTab, setSelectedTab] = useState("standard");
  const [activeSystem, setActiveSystem] = useState<"standard" | "normal" | null>(null);
  const { handleToggleAI, isLoading: isToggleLoading, isPaused } = useAISettings();
  const { userSettings, refetchSettings, userId } = useUserSettings();
  const [isTestingTrigger, setIsTestingTrigger] = useState(false);
  const [isTestingSms, setIsTestingSms] = useState(false);

  // Update active system and selected tab based on isPaused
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
  
  const handleTestTrigger = async () => {
    try {
      setIsTestingTrigger(true);
      const { data, error } = await supabase.functions.invoke('create-sms-notification-trigger', {
        body: {}
      });
      
      if (error) {
        console.error('Error calling create-sms-notification-trigger:', error);
        toast.error(`Error: ${error.message || 'Failed to create SMS notification trigger'}`);
        return;
      }
      
      console.log('Trigger setup result:', data);
      toast.success('SMS notification trigger created successfully');
    } catch (error) {
      console.error('Error:', error);
      toast.error('An unexpected error occurred');
    } finally {
      setIsTestingTrigger(false);
    }
  };
  
  const handleTestSms = async () => {
    try {
      setIsTestingSms(true);
      
      if (!userSettings?.sms_notification_phone_number || !userSettings?.enable_sms_notifications) {
        toast.warning('SMS notifications are not configured. Please enable them and add a phone number first.');
        return;
      }
      
      // Create a mock call record for testing
      const mockCall = {
        id: 'test-call-id-' + Date.now(),
        user_id: userId,
        from_number: '+447830374310',
        cheslin_phone_number: userSettings?.cheslin_phone_number || '',
        call_length: 2.5,
        transcript: 'This is a test transcript for SMS notification testing.',
        summary: 'Test summary: Caller requested information about services.',
        reservation_success: false,
        created_at: new Date().toISOString()
      };
      
      const { data, error } = await supabase.functions.invoke('test-sms-notification', {
        body: {
          record: mockCall,
          user_id: userId,
          notification_phone: userSettings?.sms_notification_phone_number
        }
      });
      
      if (error) {
        console.error('Error calling test-sms-notification:', error);
        toast.error(`Error: ${error.message || 'Failed to test SMS notification'}`);
        return;
      }
      
      console.log('SMS test result:', data);
      toast.success('SMS test notification sent successfully');
    } catch (error) {
      console.error('Error:', error);
      toast.error('An unexpected error occurred');
    } finally {
      setIsTestingSms(false);
    }
  };

  return (
    <main className="flex-1 w-full md:ml-64 p-2 md:p-8 mt-14 md:mt-0 bg-white">
      <div className="max-w-4xl mx-auto space-y-3 md:space-y-8">
        <div className="md:mb-8 px-2">
          <h1 className="text-lg md:text-2xl font-bold text-slate-900">Settings</h1>
          <p className="text-sm md:text-base text-slate-600">Customize your AI assistant's behavior</p>
        </div>

        {/* Temporary Test Buttons - FOR TESTING ONLY */}
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mx-2">
          <h3 className="text-amber-800 font-medium mb-3">SMS Notification Testing</h3>
          <div className="flex flex-wrap gap-2">
            <Button 
              variant="outline" 
              size="sm" 
              className="bg-white border-amber-300"
              onClick={handleTestTrigger}
              disabled={isTestingTrigger}
            >
              <Wrench className="h-4 w-4 mr-2 text-amber-700" />
              {isTestingTrigger ? 'Setting up...' : 'Setup SMS Trigger'}
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              className="bg-white border-amber-300"
              onClick={handleTestSms}
              disabled={isTestingSms}
            >
              <Bell className="h-4 w-4 mr-2 text-amber-700" />
              {isTestingSms ? 'Sending...' : 'Test SMS Notification'}
            </Button>
          </div>
          <p className="text-xs text-amber-700 mt-2">
            These buttons are for testing purposes only. First set up the trigger, then try sending a test notification.
          </p>
        </div>

        {!hasPhoneNumber && <NoPhoneNumberMessage />}

        <div className="px-2">
          <ConfigTabs
            selectedTab={selectedTab}
            activeSystem={activeSystem}
            onTabChange={handleTabChange}
            disabled={!hasPhoneNumber}
          />

          <div className={`${selectedTab === "normal" ? "block" : "hidden"}`}>
            <NormalVoicemailCard
              isActive={activeSystem === "normal"}
              onActivate={handleNormalActivation}
              disabled={!hasPhoneNumber}
            />
          </div>

          <div className={`${selectedTab === "standard" ? "block" : "hidden"}`}>
            <StandardAICard
              isActive={activeSystem === "standard"}
              userSettings={userSettings}
              userId={user?.id || ""}
              onActivate={handleStandardActivation}
              onUpdateSettings={refetchSettings}
              disabled={!hasPhoneNumber}
            />
          </div>

          <div className={`${selectedTab === "advanced" ? "block" : "hidden"}`}>
            <AdvancedAICard disabled={!hasPhoneNumber} />
          </div>
          
          {/* SMS Notifications Card - shown regardless of selected tab */}
          <SmsNotificationsCard
            userId={user?.id || ""}
            currentPhoneNumber={userSettings?.sms_notification_phone_number || null}
            enableSmsNotifications={userSettings?.enable_sms_notifications || false}
            onUpdateSettings={refetchSettings}
            disabled={!hasPhoneNumber}
          />
        </div>
      </div>
    </main>
  );
}
