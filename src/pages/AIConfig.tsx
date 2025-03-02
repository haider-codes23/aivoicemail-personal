
import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useAISettings } from "@/hooks/useAISettings";
import { useUserSettings } from "@/hooks/useUserSettings";
import { ConfigTabs } from "@/components/ai-config/ConfigTabs";
import { NoPhoneNumberMessage } from "@/components/ai-config/NoPhoneNumberMessage";
import { toast } from "sonner";
import { AIConfigHeader } from "@/components/ai-config/AIConfigHeader";
import { SMSTestingPanel } from "@/components/ai-config/SMSTestingPanel";
import { TabContentDisplay } from "@/components/ai-config/TabContentDisplay";

export default function AIConfig() {
  const { user } = useAuth();
  const [selectedTab, setSelectedTab] = useState("standard");
  const [activeSystem, setActiveSystem] = useState<"standard" | "normal" | null>(null);
  const { handleToggleAI, isLoading: isToggleLoading, isPaused } = useAISettings();
  const { userSettings, refetchSettings, userId } = useUserSettings();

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
        <AIConfigHeader 
          title="Settings" 
          description="Customize your AI assistant's behavior" 
        />

        <SMSTestingPanel 
          userId={user?.id} 
          userSettings={userSettings} 
        />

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
