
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
  booking_notification_phone: string;
  booking_notification_email: string;
  support_key_value_pairs: Array<{ key: string; value: string }> | null;
  support_files_paths: string[] | null;
  simple_ai_prompt: string;
  pathway_id: string | null;
  basic_knowledgebase_id: string | null;
  knowledgebase_text: string | null;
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
      // First get the user settings to retrieve pathway_id and phone number
      const { data: userSettings, error: settingsError } = await supabase
        .from('user_settings')
        .select('pathway_id, basic_knowledgebase_id, cheslin_phone_number')
        .eq('user_id', userId)
        .single();

      if (settingsError) {
        console.error('Error fetching user settings:', settingsError);
        throw settingsError;
      }

      // Update the database
      const { error } = await supabase
        .from('user_settings')
        .update({
          basic_capabilities_greeting: greeting,
          basic_capabilities_prompt: prompt,
          simple_ai_prompt: simplePrompt
        })
        .eq('user_id', userId);

      if (error) throw error;
      
      // Call the edge function to update Bland AI pathway
      if (userSettings?.pathway_id) {
        try {
          const blandResponse = await supabase.functions.invoke('update-bland-pathway', {
            body: {
              userId,
              greeting,
              prompt,
              knowledgebaseId: userSettings.basic_knowledgebase_id,
              phoneNumber: userSettings.cheslin_phone_number,
              pathwayId: userSettings.pathway_id
            }
          });
          
          if (blandResponse.error) {
            console.error('Error updating Bland AI pathway:', blandResponse.error);
            // We'll still consider the update successful if only the database update succeeded
            toast.warning("Settings saved but failed to update AI pathway");
          }
        } catch (blandError) {
          console.error('Exception updating Bland AI pathway:', blandError);
          // We'll still consider the update successful if only the database update succeeded
          toast.warning("Settings saved but failed to update AI pathway");
        }
      }
      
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
