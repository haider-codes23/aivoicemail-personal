
import { Switch } from "@/components/ui/switch";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useAISettings } from "@/hooks/useAISettings";

export function AIStatus() {
  const { isPaused, handleToggleAI } = useAISettings();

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
            onCheckedChange={() => handleToggleAI()}
          />
          <div>
            <p className="font-medium">
              {isPaused ? 'AI Assistant Paused' : 'AI Assistant Active'}
            </p>
            <p className="text-sm text-slate-500">
              {isPaused 
                ? 'Using normal message bank system' 
                : 'AI is handling your calls'}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
