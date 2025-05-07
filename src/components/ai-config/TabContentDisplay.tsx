
import React from 'react';
import { StandardAICard } from './StandardAICard';
import { NormalVoicemailCard } from './NormalVoicemailCard';
import { AdvancedAICard } from './AdvancedAICard';
import { UserSettings } from '@/types/ai-config';
import { NotificationsCard } from './NotificationsCard';
import { useAuth } from '@/contexts/AuthContext';

interface TabContentDisplayProps {
  selectedTab: string;
  activeSystem: "standard" | "normal" | "advanced" | null;
  hasPhoneNumber: boolean;
  userSettings: UserSettings;
  userId: string;
  handleStandardActivation: () => Promise<void>;
  handleNormalActivation: () => void;
  handleAdvancedActivation: () => Promise<void>;
  refetchSettings: () => Promise<void>;
  isAdvancedAI: boolean;
}

export const TabContentDisplay: React.FC<TabContentDisplayProps> = ({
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
}) => {
  const { user } = useAuth();
  
  const renderStandardTab = () => (
    <StandardAICard 
      isActive={activeSystem === "standard"}
      userSettings={userSettings}
      userId={userId}
      onActivate={handleStandardActivation}
      onUpdateSettings={refetchSettings as any} // Cast to match expected type
      disabled={!hasPhoneNumber}
      isAdvancedAI={isAdvancedAI}
      hasPhoneNumber={hasPhoneNumber}
      refetchSettings={refetchSettings}
    />
  );

  const renderNormalTab = () => (
    <NormalVoicemailCard 
      isActive={activeSystem === "normal"}
      onActivate={handleNormalActivation}
      disabled={!hasPhoneNumber}
      isAdvancedAI={isAdvancedAI}
      hasPhoneNumber={hasPhoneNumber}
    />
  );

  const renderAdvancedTab = () => (
    <div className="space-y-6">
      <AdvancedAICard 
        isActive={activeSystem === "advanced"}
        onActivate={handleAdvancedActivation}
        disabled={!hasPhoneNumber}
        hasPhoneNumber={hasPhoneNumber}
      />
    </div>
  );

  const renderContent = () => {
    switch (selectedTab) {
      case "standard":
        return renderStandardTab();
      case "normal":
        return renderNormalTab();
      case "advanced":
        return renderAdvancedTab();
      default:
        return <div>Select a tab to view content</div>;
    }
  };

  return (
    <div className="mt-6 space-y-8">
      {/* Tab Content */}
      <div>
        {renderContent()}
      </div>
      
      {/* Notification Settings - Now placed below all tab content */}
      {hasPhoneNumber && userSettings && (
        <NotificationsCard 
          userId={user?.id || ""}
          currentPhoneNumber={userSettings.sms_notification_phone_number}
          enableSmsNotifications={userSettings.enable_sms_notifications}
          currentEmail={userSettings.notification_email}
          enableEmailNotifications={userSettings.enable_email_notifications}
          onUpdateSettings={refetchSettings}
          disabled={!hasPhoneNumber}
        />
      )}
    </div>
  );
}
