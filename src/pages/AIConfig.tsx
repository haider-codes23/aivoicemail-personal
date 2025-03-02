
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

export default function AIConfig() {
  const { user } = useAuth();
  const [selectedTab, setSelectedTab] = useState("standard");
  const [activeSystem, setActiveSystem] = useState<"standard" | "normal" | null>(null);
  const { handleToggleAI, isLoading: isToggleLoading, isPaused } = useAISettings();
  const { userSettings, refetchSettings } = useUserSettings();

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

  return (
    <main className="flex-1 w-full md:ml-64 p-2 md:p-8 mt-14 md:mt-0 bg-white">
      <div className="max-w-4xl mx-auto space-y-3 md:space-y-8">
        <div className="md:mb-8 px-2">
          <h1 className="text-lg md:text-2xl font-bold text-slate-900">Settings</h1>
          <p className="text-sm md:text-base text-slate-600">Customize your AI assistant's behavior</p>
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
