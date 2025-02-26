
import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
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

interface BasicCapabilitiesFormProps {
  greeting: string;
  prompt: string;
  simplePrompt: string;
  userId: string;
  onUpdate: (options?: RefetchOptions | undefined) => Promise<QueryObserverResult<UserSettings, Error>>;
  disabled?: boolean;
}

export function BasicCapabilitiesForm({ 
  greeting: initialGreeting, 
  prompt: initialPrompt,
  simplePrompt: initialSimplePrompt,
  userId, 
  onUpdate, 
  disabled 
}: BasicCapabilitiesFormProps) {
  const [greeting, setGreeting] = useState(initialGreeting);
  const [prompt, setPrompt] = useState(initialPrompt);
  const [simplePrompt, setSimplePrompt] = useState(initialSimplePrompt);
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    setGreeting(initialGreeting);
    setPrompt(initialPrompt);
    setSimplePrompt(initialSimplePrompt);
  }, [initialGreeting, initialPrompt, initialSimplePrompt]);

  const handleUpdate = async () => {
    setIsUpdating(true);
    try {
      const { error } = await supabase
        .from('user_settings')
        .update({
          basic_capabilities_greeting: greeting,
          basic_capabilities_prompt: prompt,
          simple_ai_prompt: simplePrompt
        })
        .eq('user_id', userId);

      if (error) throw error;
      
      toast.success("Basic capabilities updated successfully");
      await onUpdate();
    } catch (error) {
      console.error('Error updating basic capabilities:', error);
      toast.error("Failed to update basic capabilities");
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <Card className="mt-4">
      <CardContent className="p-4 space-y-4">
        <div className="space-y-2">
          <label htmlFor="greeting" className="text-sm font-medium text-gray-700">
            Greeting
          </label>
          <Input
            id="greeting"
            placeholder="Enter a custom greeting"
            value={greeting}
            onChange={(e) => setGreeting(e.target.value)}
            disabled={disabled}
          />
        </div>
        <div className="space-y-2">
          <label htmlFor="simplePrompt" className="text-sm font-medium text-gray-700">
            Simple AI prompt
          </label>
          <Input
            id="simplePrompt"
            placeholder="Enter a simple AI prompt"
            value={simplePrompt}
            onChange={(e) => setSimplePrompt(e.target.value)}
            disabled={disabled}
          />
        </div>
        <Button
          onClick={handleUpdate}
          disabled={isUpdating || disabled}
          className="w-full"
        >
          {isUpdating ? "Updating..." : "Update details"}
        </Button>
      </CardContent>
    </Card>
  );
}
