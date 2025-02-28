
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAISettings } from "@/hooks/useAISettings";
import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

interface AIStatusProps {
  isActive: boolean;
  onActivate: () => void;
  disabled?: boolean;
}

export function AIStatus({ isActive, onActivate, disabled }: AIStatusProps) {
  const { user } = useAuth();
  const { isPaused, handleToggleAI, isLoading } = useAISettings();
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
      // Call the handleToggleAI function from useAISettings
      await handleToggleAI();
      
      // Notify parent component about the activation
      onActivate();
      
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
