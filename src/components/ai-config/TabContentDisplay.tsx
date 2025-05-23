
import { StandardAICard } from "./StandardAICard";
import { NormalVoicemailCard } from "./NormalVoicemailCard";
import { AdvancedAICard } from "./AdvancedAICard";
import { UserSettings } from "@/types/ai-config";
import { QueryObserverResult, RefetchOptions } from "@tanstack/react-query";

interface TabContentDisplayProps {
  selectedTab: string;
  activeSystem: "standard" | "normal" | "advanced" | null;
  hasPhoneNumber: boolean;
  userSettings: UserSettings | null;
  userId: string;
  handleStandardActivation: () => Promise<void>;
  handleNormalActivation: () => void;
  handleAdvancedActivation: () => Promise<void>;
  refetchSettings: (options?: RefetchOptions | undefined) => Promise<QueryObserverResult<UserSettings, Error>>;
  isAdvancedAI: boolean;
}

export function TabContentDisplay({
  selectedTab,
  activeSystem,
  hasPhoneNumber,
  userSettings,
  userId,
  handleStandardActivation,
  handleNormalActivation,
  handleAdvancedActivation,
  refetchSettings,
  isAdvancedAI
}: TabContentDisplayProps) {
  const renderTabContent = () => {
    switch (selectedTab) {
      case "standard":
        return (
          <StandardAICard
            isActive={activeSystem === "standard"}
            onActivate={handleStandardActivation}
            disabled={!hasPhoneNumber || isAdvancedAI}
            hasPhoneNumber={hasPhoneNumber}
            userSettings={userSettings}
            userId={userId}
            onUpdateSettings={refetchSettings}
            refetchSettings={refetchSettings}
          />
        );

      case "normal":
        return (
          <NormalVoicemailCard
            isActive={activeSystem === "normal"}
            onActivate={handleNormalActivation}
            disabled={!hasPhoneNumber || isAdvancedAI}
            hasPhoneNumber={hasPhoneNumber}
          />
        );

      case "advanced":
        return (
          <AdvancedAICard
            isActive={activeSystem === "advanced"}
            onActivate={handleAdvancedActivation}
            disabled={!hasPhoneNumber}
            hasPhoneNumber={hasPhoneNumber}
            userSettings={userSettings}
            refetchSettings={refetchSettings}
          />
        );

      default:
        return null;
    }
  };

  return <div className="mt-4">{renderTabContent()}</div>;
}
