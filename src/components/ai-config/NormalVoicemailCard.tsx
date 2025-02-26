
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AIStatus } from "./AIStatus";
import { BasicCapabilitiesForm } from "./BasicCapabilitiesForm";
import { QueryObserverResult, RefetchOptions } from "@tanstack/react-query";

interface UserSettings {
  cheslin_phone_number: string;
  is_paused: boolean;
  basic_capabilities_greeting: string;
  basic_capabilities_prompt: string;
  booking_service_description: string;
  booking_required_info: string;
  booking_opening_hours: string;
  simple_ai_prompt: string;
}

interface NormalVoicemailCardProps {
  isActive: boolean;
  onActivate: () => void;
  disabled?: boolean;
  userSettings?: UserSettings | null;
  userId: string;
  onUpdateSettings: (options?: RefetchOptions | undefined) => Promise<QueryObserverResult<UserSettings, Error>>;
}

export function NormalVoicemailCard({ 
  isActive, 
  onActivate, 
  disabled,
  userSettings,
  userId,
  onUpdateSettings
}: NormalVoicemailCardProps) {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="p-4 md:p-6">
          <CardTitle className="text-lg md:text-xl">Normal Voicemail System</CardTitle>
          <CardDescription className="text-xs md:text-sm">
            Configure your standard voicemail settings
          </CardDescription>
        </CardHeader>
        <CardContent className="p-4 md:p-6 pt-0">
          <AIStatus 
            isActive={isActive}
            onActivate={onActivate}
            disabled={disabled}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="p-4 md:p-6">
          <CardTitle className="text-lg md:text-xl">Add a little bit of AI to your voicemail?</CardTitle>
        </CardHeader>
        <CardContent className="p-4 md:p-6 pt-0">
          <BasicCapabilitiesForm
            greeting={userSettings?.basic_capabilities_greeting || ""}
            prompt={userSettings?.basic_capabilities_prompt || ""}
            simplePrompt={userSettings?.simple_ai_prompt || ""}
            userId={userId}
            onUpdate={onUpdateSettings}
            disabled={disabled}
          />
        </CardContent>
      </Card>
    </div>
  );
}
