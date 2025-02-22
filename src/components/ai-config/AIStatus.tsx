
import { Switch } from "@/components/ui/switch";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useAISettings } from "@/hooks/useAISettings";
import { useState } from "react";

export function AIStatus() {
  const { isPaused, handleToggleAI, isLoading } = useAISettings();
  const [isUpdating, setIsUpdating] = useState(false);

  const handleToggle = async () => {
    console.log('Toggle clicked, current state:', { isPaused, isUpdating });
    setIsUpdating(true);
    try {
      await handleToggleAI();
    } finally {
      setIsUpdating(false);
    }
  };

  if (isLoading) {
    return (
      <Card className="mb-6">
        <CardContent className="p-6">
          <p>Loading settings...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="mb-6">
      <CardHeader>
        <CardTitle>AI Assistant Status</CardTitle>
        <CardDescription>
          Message bank message transcriptions can be found in your dashboard
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-center space-x-4">
          <Switch
            checked={!isPaused}
            onCheckedChange={handleToggle}
            disabled={isUpdating}
            id="ai-toggle"
          />
          <div>
            <p className="font-medium">
              {isPaused ? 'AI Assistant Paused' : 'AI Assistant Active'}
            </p>
            <p className="text-sm text-slate-500">
              {isUpdating 
                ? 'Updating status...'
                : isPaused 
                  ? 'Using normal message bank system' 
                  : 'AI is handling all calls that go to voicemail'}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
