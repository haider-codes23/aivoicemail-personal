
import { NormalVoicemailCard } from "@/components/ai-config/NormalVoicemailCard";
import { StandardAICard } from "@/components/ai-config/StandardAICard";
import { AdvancedAICard } from "@/components/ai-config/AdvancedAICard";
import { NotificationsCard } from "@/components/ai-config/NotificationsCard";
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
  isAdvancedAI?: boolean;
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
  isAdvancedAI = false
}: TabContentDisplayProps) {
  // Make sure we have userSettings before rendering the content
  if (!userSettings) {
    return null;
  }
  
  return (
    <>
      <div className={`${selectedTab === "normal" ? "block" : "hidden"}`}>
        <NormalVoicemailCard
          isActive={activeSystem === "normal"}
          onActivate={handleNormalActivation}
          disabled={!hasPhoneNumber || isAdvancedAI}
        />
      </div>

      <div className={`${selectedTab === "standard" ? "block" : "hidden"}`}>
        <StandardAICard
          isActive={activeSystem === "standard"}
          userSettings={userSettings}
          userId={userId}
          onActivate={handleStandardActivation}
          onUpdateSettings={refetchSettings}
          disabled={!hasPhoneNumber || isAdvancedAI}
        />
      </div>

      <div className={`${selectedTab === "advanced" ? "block" : "hidden"}`}>
        <AdvancedAICard 
          isActive={activeSystem === "advanced"}
          onActivate={handleAdvancedActivation}
          disabled={!hasPhoneNumber} 
        />
      </div>
      
      <NotificationsCard
        userId={userId}
        currentPhoneNumber={userSettings?.sms_notification_phone_number || null}
        enableSmsNotifications={userSettings?.enable_sms_notifications || false}
        currentEmail={userSettings?.notification_email || null}
        enableEmailNotifications={userSettings?.enable_email_notifications || false}
        onUpdateSettings={refetchSettings}
        disabled={!hasPhoneNumber}
      />
    </>
  );
}
