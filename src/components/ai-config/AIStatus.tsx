
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAISettings } from "@/hooks/useAISettings";
import { useState } from "react";

interface AIStatusProps {
  isActive: boolean;
  onActivate: () => void;
  disabled?: boolean;
}

export function AIStatus({ isActive, onActivate, disabled }: AIStatusProps) {
  const {
    isPaused,
    handleToggleAI,
    isLoading
  } = useAISettings();
  const [isUpdating, setIsUpdating] = useState(false);

  const handleClick = async () => {
    console.log('Normal voicemail toggle clicked, current state:', {
      isPaused,
      isUpdating
    });
    setIsUpdating(true);
    try {
      await handleToggleAI();
      onActivate(); // Notify parent component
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
        className={`w-full transition-all duration-200 ${
          isActive 
            ? "bg-primary text-white translate-x-2" 
            : "bg-secondary text-secondary-foreground"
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
