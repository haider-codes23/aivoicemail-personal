
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AIStatus } from "./AIStatus";

interface NormalVoicemailCardProps {
  isActive: boolean;
  onActivate: () => void;
  disabled?: boolean;
}

export function NormalVoicemailCard({ isActive, onActivate, disabled }: NormalVoicemailCardProps) {
  return (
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
  );
}
