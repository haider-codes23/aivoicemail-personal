
import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useAISettings } from "@/hooks/useAISettings";
import { useUserSettings } from "@/hooks/useUserSettings";
import { ConfigTabs } from "@/components/ai-config/ConfigTabs";
import { NoPhoneNumberMessage } from "@/components/ai-config/NoPhoneNumberMessage";
import { toast } from "sonner";
import { AIConfigHeader } from "@/components/ai-config/AIConfigHeader";
import { TabContentDisplay } from "@/components/ai-config/TabContentDisplay";

export default function AIConfig() {
  const { user } = useAuth();
  const [selectedTab, setSelectedTab] = useState("standard");
  const [activeSystem, setActiveSystem] = useState<"standard" | "normal" | "advanced" | null>(null);
  const { handleToggleAI, isLoading: isToggleLoading, isPaused } = useAISettings();
  const { userSettings, refetchSettings, userId, isLoading: isSettingsLoading } = useUserSettings();

  // Wait for both settings to load before determining the active system
  useEffect(() => {
    if (!isSettingsLoading && userSettings) {
      if (userSettings?.is_advanced_ai) {
        setActiveSystem("advanced");
        setSelectedTab("advanced");
      } else if (isPaused) {
        setActiveSystem("normal");
        setSelectedTab("normal");
      } else {
        setActiveSystem("standard");
        setSelectedTab("standard");
      }
    }
  }, [isPaused, userSettings?.is_advanced_ai, isSettingsLoading, userSettings]);

  // Only consider having a phone number if settings have loaded and the number exists
  const hasPhoneNumber = !isSettingsLoading && !!userSettings?.cheslin_phone_number;
  const isAdvancedAI = !isSettingsLoading && !!userSettings?.is_advanced_ai;
  
  const handleTabChange = (value: string) => {
    if (!hasPhoneNumber) {
      toast.error("Please set up your Cheslin voicemail number first to access these settings");
      return;
    }
    
    if (isAdvancedAI && (value === "normal" || value === "standard")) {
      toast.info("You're using Advanced AI. To modify other settings, deactivate Advanced AI first.");
      return;
    }
    
    setSelectedTab(value);
  };

  const handleStandardActivation = async () => {
    if (!hasPhoneNumber) {
      toast.error("Please set up your Cheslin voicemail number first to access these settings");
      return;
    }
    
    if (isAdvancedAI) {
      toast.info("You're using Advanced AI. To use Standard AI, deactivate Advanced AI first.");
      return;
    }
    
    await handleToggleAI();
  };

  const handleNormalActivation = () => {
    if (!hasPhoneNumber) {
      toast.error("Please set up your Cheslin voicemail number first to access these settings");
      return;
    }
    
    if (isAdvancedAI) {
      toast.info("You're using Advanced AI. To use Standard Voicemail, deactivate Advanced AI first.");
      return;
    }
    
    setActiveSystem("normal");
    setSelectedTab("normal");
  };
  
  const handleAdvancedActivation = async () => {
    // We no longer need functionality here since we redirect to booking
    // This function is kept for consistency in the interface
    return;
  };

  // Show a loading state while the settings are being fetched
  if (isSettingsLoading) {
    return (
      <main className="flex-1 w-full md:ml-64 p-2 md:p-8 mt-14 md:mt-0 bg-white">
        <div className="max-w-4xl mx-auto space-y-3 md:space-y-8">
          <AIConfigHeader 
            title="Settings" 
            description="Customizing your AI assistant's behavior" 
          />
          <div className="flex items-center justify-center py-12">
            <div className="animate-pulse text-center">
              <p className="text-gray-500">Loading your settings...</p>
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 w-full md:ml-64 p-2 md:p-8 mt-14 md:mt-0 bg-white">
      <div className="max-w-4xl mx-auto space-y-3 md:space-y-8">
        <AIConfigHeader 
          title="Settings" 
          description="Customize your AI assistant's behavior" 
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
            handleAdvancedActivation={handleAdvancedActivation}
            refetchSettings={refetchSettings}
            isAdvancedAI={isAdvancedAI}
          />
        </div>
      </div>
    </main>
  );
}
