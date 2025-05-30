
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import PathwayViewer from "./PathwayViewer";
import { CustomerSupportForm } from "./CustomerSupportForm";
import { NotificationsCard } from "./NotificationsCard";
import { supabase } from "@/integrations/supabase/client";
import { QueryObserverResult, RefetchOptions } from "@tanstack/react-query";
import { UserSettings } from "@/types/ai-config";

interface AdvancedAICardProps {
  isActive?: boolean;
  onActivate?: () => void;
  disabled?: boolean;
  hasPhoneNumber?: boolean;
  userSettings?: UserSettings;
  refetchSettings?: (options?: RefetchOptions | undefined) => Promise<QueryObserverResult<UserSettings, Error>>;
}

export function AdvancedAICard({
  isActive = false,
  onActivate,
  disabled = false,
  hasPhoneNumber = true,
  userSettings,
  refetchSettings
}: AdvancedAICardProps) {
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [showPathway, setShowPathway] = useState(false);
  const [pathwayId, setPathwayId] = useState<string | null>(null);

  const handleBookCall = () => {
    // Redirect to the booking page
    window.location.href = "/booking";
    toast.success("Redirecting to book your expert onboarding call");
  };

  const handleLoadPathway = async () => {
    setIsLoading(true);
    try {
      // Get the user's pathway_id from settings
      const { data, error } = await supabase
        .from('user_settings')
        .select('pathway_id')
        .eq('user_id', user?.id)
        .single();

      if (error) {
        throw error;
      }

      if (!data.pathway_id) {
        toast.error("No pathway found. Please contact support.");
        return;
      }

      setPathwayId(data.pathway_id);
      setShowPathway(true);
      toast.success("Pathway loaded successfully");
    } catch (error) {
      console.error("Error loading pathway:", error);
      toast.error("Failed to load pathway");
    } finally {
      setIsLoading(false);
    }
  };

  // Create a wrapper function for refetchSettings that returns Promise<void>
  const handleRefetchSettings = async (options?: RefetchOptions | undefined): Promise<QueryObserverResult<UserSettings, Error>> => {
    if (refetchSettings) {
      try {
        return await refetchSettings(options);
      } catch (error) {
        console.error("Error refetching settings:", error);
        throw error;
      }
    }
    throw new Error("refetchSettings function is not defined");
  };

  const handleUpdateSettings = () => {
    if (refetchSettings) {
      refetchSettings();
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="p-4 md:p-6">
          <CardTitle className="text-lg md:text-xl">Advanced AI Agent</CardTitle>
          <CardDescription className="text-xs md:text-sm">
            Experience our most powerful AI capabilities
          </CardDescription>
        </CardHeader>
        <CardContent className="p-4 md:p-6 pt-0 space-y-6">
          <div className="space-y-4">
            {isActive ? (
              <>
                <p className="text-sm text-green-600">Your system is now using our advanced AI capabilities.</p>
                
                {showPathway ? (
                  <div className="space-y-4">
                    <p className="text-sm text-slate-700 font-medium">
                      Your Advanced AI Conversation Pathway
                    </p>
                    <PathwayViewer pathwayId={pathwayId} userId={user?.id || ""} />
                    <p className="text-xs text-slate-500 mt-2">
                      This diagram shows how your AI assistant navigates conversations with your callers. 
                      Click on nodes to see more details.
                    </p>
                    
                    {/* Customer Support Form */}
                    {userSettings && refetchSettings && (
                      <div className="mt-6">
                        <CustomerSupportForm
                          keyValuePairs={userSettings.support_key_value_pairs}
                          filesPaths={userSettings.support_files_paths}
                          userId={user?.id || ""}
                          onUpdate={handleRefetchSettings}
                          disabled={disabled}
                        />
                      </div>
                    )}
                  </div>
                ) : (
                  <Button 
                    onClick={handleLoadPathway} 
                    disabled={isLoading}
                    className="w-full transition-all duration-200"
                  >
                    {isLoading ? "Loading..." : "Load Pathway"}
                  </Button>
                )}
                
                <p className="text-sm text-slate-600 mt-2">
                  Toggling to Standard AI and Voicemail may be disabled for stability. Your ääni contact can help with any changes you'd like.
                </p>
              </>
            ) : (
              <>
                <p className="text-sm text-slate-600">
                  Advanced AI unlocks enhanced conversational abilities with greater context awareness and specialized knowledge.
                </p>
                
                <ul className="list-disc list-inside text-sm text-slate-600 space-y-2">
                  <li>More sophisticated conversation handling</li>
                  <li>Better understanding of complex requests</li>
                  <li>Expanded knowledge base capabilities</li>
                  <li>Improved caller experience</li>
                </ul>
                
                {/* CRM Integration Logos */}
                <div className="pt-2 pb-1">
                  <p className="text-sm font-medium text-slate-700 mb-2">
                    Integrates with your favorite CRM systems:
                  </p>
                  <div className="grid grid-cols-2 gap-3 py-2">
                    <div className="flex items-center justify-center bg-white p-3 rounded-lg shadow-sm border border-gray-100 h-16">
                      <img src="/lovable-uploads/3a5059f9-7718-4187-a506-dd90a21f8730.png" alt="OpenTable" className="h-10 object-contain" />
                    </div>
                    <div className="flex items-center justify-center bg-white p-3 rounded-lg shadow-sm border border-gray-100 h-16">
                      <img src="/lovable-uploads/015e66ef-02d5-4482-9f52-07936b88f0e6.png" alt="HubSpot" className="h-10 object-contain" />
                    </div>
                    <div className="flex items-center justify-center bg-white p-3 rounded-lg shadow-sm border border-gray-100 h-16">
                      <img src="/lovable-uploads/cae02891-984b-4cb9-b369-63f2fd26cadf.png" alt="CargoWise" className="h-10 object-contain" />
                    </div>
                    <div className="flex items-center justify-center bg-white p-3 rounded-lg shadow-sm border border-gray-100 h-16">
                      <span className="text-sm text-slate-600 font-medium">and many more...</span>
                    </div>
                  </div>
                </div>
                
                <Button onClick={handleBookCall} disabled={isLoading || disabled} className="w-full transition-all duration-200">
                  {isLoading ? "Loading..." : "Book Expert Onboarding Call"}
                </Button>
              </>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Notifications Card */}
      {userSettings && (
        <NotificationsCard
          userId={user?.id || ""}
          currentPhoneNumber={userSettings.sms_notification_phone_number}
          enableSmsNotifications={userSettings.enable_sms_notifications}
          currentEmail={userSettings.notification_email}
          enableEmailNotifications={userSettings.enable_email_notifications}
          onUpdateSettings={handleUpdateSettings}
          disabled={disabled}
        />
      )}
    </div>
  );
}
