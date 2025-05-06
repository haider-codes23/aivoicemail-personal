
import React from 'react';
import { StandardAICard } from './StandardAICard';
import { NormalVoicemailCard } from './NormalVoicemailCard';
import { AdvancedAICard } from './AdvancedAICard';
import PathwayViewer from './PathwayViewer';
import { UserSettings } from '@/types/ai-config';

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
      
      {activeSystem === "advanced" && userSettings?.pathway_id && (
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-4">
          <h3 className="text-lg font-medium mb-4">AI Pathway Editor</h3>
          <PathwayViewer pathwayId={userSettings.pathway_id} userId={userId} />
        </div>
      )}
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
    <div className="mt-6">
      {renderContent()}
    </div>
  );
}
