import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useAISettings } from "@/hooks/useAISettings";
import { useUserSettings } from "@/hooks/useUserSettings";
import { ConfigTabs } from "@/components/ai-config/ConfigTabs";
import { NoPhoneNumberMessage } from "@/components/ai-config/NoPhoneNumberMessage";
import { toast } from "sonner";
import { AIConfigHeader } from "@/components/ai-config/AIConfigHeader";
import { TabContentDisplay } from "@/components/ai-config/TabContentDisplay";
import { Skeleton } from "@/components/ui/skeleton";
import { QueryObserverResult, RefetchOptions } from "@tanstack/react-query";
import { UserSettings } from "@/types/ai-config";

export default function AIConfig() {
  const { user } = useAuth();
  const [selectedTab, setSelectedTab] = useState("standard");
  const [activeSystem, setActiveSystem] = useState<"standard" | "normal" | "advanced" | null>(null);
  const { handleToggleAI, isLoading: isToggleLoading, isPaused } = useAISettings();
  const { userSettings, refetchSettings, userId, isLoading: isSettingsLoading } = useUserSettings();
  
  // Force a refresh of settings data when the component mounts
  useEffect(() => {
    if (user?.id) {
      console.log("AIConfig: Forcing refresh of user settings");
      // Force a fresh fetch of settings data
      refetchSettings()
        .then(() => console.log("AIConfig: Settings refreshed successfully"))
        .catch(error => console.error("AIConfig: Error refreshing settings:", error));
    }
  }, [user?.id, refetchSettings]);

  // Define a wrapper function that returns Promise<void> for refetchSettings
  const handleRefetchSettings = async (): Promise<void> => {
    try {
      await refetchSettings();
    } catch (error) {
      console.error("Error refetching settings:", error);
    }
  };

  // Wait for both settings to load before determining the active system
  useEffect(() => {
    if (!isSettingsLoading && userSettings) {
      console.log("AIConfig: Determining active system based on settings:", { 
        isAdvanced: userSettings?.is_advanced_ai, 
        isPaused 
      });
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

  // Enhanced loading state - more detailed and provides better visual feedback
  if (isSettingsLoading || !userSettings) {
    return (
      <main className="flex-1 w-full p-2 md:p-8 mt-14 md:mt-0 bg-white">
        <div className="max-w-4xl mx-auto space-y-3 md:space-y-8">
          <AIConfigHeader 
            title="Settings" 
            description="Customizing your AI assistant's behavior" 
          />
          <div className="flex flex-col space-y-4 p-4">
            <Skeleton className="h-8 w-full md:w-2/3" />
            <div className="space-y-6">
              <Skeleton className="h-32 w-full" />
              <Skeleton className="h-48 w-full" />
              <Skeleton className="h-24 w-full" />
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 w-full p-2 md:p-8 mt-14 md:mt-0 bg-white">
      <div className="max-w-5xl mx-auto space-y-3 md:space-y-8">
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
            refetchSettings={handleRefetchSettings}
            isAdvancedAI={isAdvancedAI}
          />
        </div>
      </div>
    </main>
  );
}
