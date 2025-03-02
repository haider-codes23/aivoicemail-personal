
import { NormalVoicemailCard } from "@/components/ai-config/NormalVoicemailCard";
import { StandardAICard } from "@/components/ai-config/StandardAICard";
import { AdvancedAICard } from "@/components/ai-config/AdvancedAICard";
import { SmsNotificationsCard } from "@/components/ai-config/SmsNotificationsCard";
import { UserSettings } from "@/types/ai-config";
import { QueryObserverResult, RefetchOptions } from "@tanstack/react-query";

interface TabContentDisplayProps {
  selectedTab: string;
  activeSystem: "standard" | "normal" | null;
  hasPhoneNumber: boolean;
  userSettings: UserSettings | null;
  userId: string;
  handleStandardActivation: () => Promise<void>;
  handleNormalActivation: () => void;
  refetchSettings: (options?: RefetchOptions | undefined) => Promise<QueryObserverResult<UserSettings, Error>>;
}

export function TabContentDisplay({
  selectedTab,
  activeSystem,
  hasPhoneNumber,
  userSettings,
  userId,
  handleStandardActivation,
  handleNormalActivation,
  refetchSettings
}: TabContentDisplayProps) {
  return (
    <>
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
          userId={userId}
          onActivate={handleStandardActivation}
          onUpdateSettings={refetchSettings}
          disabled={!hasPhoneNumber}
        />
      </div>

      <div className={`${selectedTab === "advanced" ? "block" : "hidden"}`}>
        <AdvancedAICard disabled={!hasPhoneNumber} />
      </div>
      
      <SmsNotificationsCard
        userId={userId}
        currentPhoneNumber={userSettings?.sms_notification_phone_number || null}
        enableSmsNotifications={userSettings?.enable_sms_notifications || false}
        onUpdateSettings={refetchSettings}
        disabled={!hasPhoneNumber}
      />
    </>
  );
}
