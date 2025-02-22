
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
  const { isPaused, handleToggleAI } = useAISettings();
  const [isUpdating, setIsUpdating] = useState(false);

  const handleToggle = async () => {
    setIsUpdating(true);
    try {
      await handleToggleAI();
    } finally {
      setIsUpdating(false);
    }
  };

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
                  : 'AI is handling your calls'}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
