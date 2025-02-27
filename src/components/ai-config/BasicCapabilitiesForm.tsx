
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
  const [greeting, setGreeting] = useState(initialGreeting || "Hello! Thanks for calling. How can I assist you today?");
  const [prompt, setPrompt] = useState(initialPrompt || "");
  const [simplePrompt, setSimplePrompt] = useState(initialSimplePrompt || "You are a helpful assistant representing the business.");
  const [isUpdating, setIsUpdating] = useState(false);
  const [errors, setErrors] = useState<{
    greeting?: string;
    simplePrompt?: string;
  }>({});

  useEffect(() => {
    setGreeting(initialGreeting || "Hello! Thanks for calling. How can I assist you today?");
    setPrompt(initialPrompt || "");
    setSimplePrompt(initialSimplePrompt || "You are a helpful assistant representing the business.");
  }, [initialGreeting, initialPrompt, initialSimplePrompt]);

  const validateForm = () => {
    const newErrors: {
      greeting?: string;
      simplePrompt?: string;
    } = {};

    if (!greeting?.trim()) {
      newErrors.greeting = "Greeting is required";
    }
    
    if (!simplePrompt?.trim()) {
      newErrors.simplePrompt = "Simple AI prompt is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleUpdate = async () => {
    if (!validateForm()) {
      toast.error("Please fill in all required fields");
      return;
    }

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
            Greeting <span className="text-red-500">*</span>
          </label>
          <Input
            id="greeting"
            placeholder="Enter a custom greeting"
            value={greeting}
            onChange={(e) => setGreeting(e.target.value)}
            disabled={disabled}
            className={errors.greeting ? "border-red-500" : ""}
          />
          {errors.greeting && (
            <p className="text-red-500 text-xs mt-1">{errors.greeting}</p>
          )}
        </div>
        <div className="space-y-2">
          <label htmlFor="simplePrompt" className="text-sm font-medium text-gray-700">
            Simple AI prompt <span className="text-red-500">*</span>
          </label>
          <Input
            id="simplePrompt"
            placeholder="Enter a simple AI prompt"
            value={simplePrompt}
            onChange={(e) => setSimplePrompt(e.target.value)}
            disabled={disabled}
            className={errors.simplePrompt ? "border-red-500" : ""}
          />
          {errors.simplePrompt && (
            <p className="text-red-500 text-xs mt-1">{errors.simplePrompt}</p>
          )}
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
