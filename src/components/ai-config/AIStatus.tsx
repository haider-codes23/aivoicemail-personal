
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAISettings } from "@/hooks/useAISettings";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

interface AIStatusProps {
  isActive: boolean;
  onActivate: () => void;
  disabled?: boolean;
}

export function AIStatus({ isActive, onActivate, disabled }: AIStatusProps) {
  const { user } = useAuth();
  const { isPaused, isLoading } = useAISettings();
  const [isUpdating, setIsUpdating] = useState(false);

  const handleClick = async () => {
    if (!user) {
      toast.error("Please log in first");
      return;
    }

    console.log('Normal voicemail toggle clicked, current state:', {
      isPaused,
      isUpdating
    });

    setIsUpdating(true);
    try {
      // First, update is_paused in the database
      const { error: updateError } = await supabase
        .from('user_settings')
        .update({ is_paused: true })
        .eq('user_id', user.id);

      if (updateError) {
        console.error('Error updating pause state:', updateError);
        toast.error("Failed to update settings");
        return;
      }

      onActivate(); // Notify parent component
      toast.success("Switched to normal voicemail system");
    } catch (error) {
      console.error('Error updating voicemail system:', error);
      toast.error("Failed to switch voicemail system");
    } finally {
      setIsUpdating(false);
    }
  };

  if (isLoading) {
    return <Card className="mb-6">
        <CardContent className="p-6">
          <p>Loading settings...</p>
        </CardContent>
      </Card>;
  }

  return (
    <div className="space-y-4">
      <Button 
        onClick={handleClick}
        disabled={isUpdating || disabled}
        variant={!isActive ? "default" : "secondary"}
        className={`w-full transition-all duration-200 ${
          isActive 
            ? "translate-x-2" 
            : ""
        }`}
      >
        {isActive ? "Voicemail System Active" : "Switch to Voicemail System"}
      </Button>
      <p className="text-sm text-slate-500 pl-1">
        {isUpdating ? 'Updating status...' : isActive ? 'Using normal message bank system' : 'AI is handling all calls that go to voicemail'}
      </p>
    </div>
  );
}
