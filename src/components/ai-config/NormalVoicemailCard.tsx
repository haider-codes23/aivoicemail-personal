
import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AIStatus } from "./AIStatus";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

interface NormalVoicemailCardProps {
  isActive: boolean;
  onActivate: () => void;
  disabled?: boolean;
  isAdvancedAI?: boolean; // Add this prop
  hasPhoneNumber?: boolean; // Add this prop
}

export function NormalVoicemailCard({ isActive, onActivate, disabled, isAdvancedAI, hasPhoneNumber }: NormalVoicemailCardProps) {
  const { user } = useAuth();
  const [voicemailGreeting, setVoicemailGreeting] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Fetch the current voicemail greeting when the component mounts
  useEffect(() => {
    if (user) {
      fetchVoicemailGreeting();
    }
  }, [user]);

  const fetchVoicemailGreeting = async () => {
    if (!user) return;

    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('user_settings')
        .select('voicemail_greeting')
        .eq('user_id', user.id)
        .single();

      if (error) {
        console.error('Error fetching voicemail greeting:', error);
        return;
      }

      if (data?.voicemail_greeting) {
        setVoicemailGreeting(data.voicemail_greeting);
      }
    } catch (error) {
      console.error('Unexpected error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const saveVoicemailGreeting = async () => {
    if (!user) {
      toast.error("Please log in first");
      return;
    }

    setIsSaving(true);
    try {
      // First, save the greeting to the database
      const { error } = await supabase
        .from('user_settings')
        .update({ voicemail_greeting: voicemailGreeting })
        .eq('user_id', user.id);

      if (error) {
        console.error('Error saving voicemail greeting to database:', error);
        toast.error("Failed to save voicemail greeting");
        return;
      }

      // Get user's pathway_id and phone number
      const { data: userSettings, error: settingsError } = await supabase
        .from('user_settings')
        .select('normal_voicemail_id, cheslin_phone_number')
        .eq('user_id', user.id)
        .single();

      if (settingsError || !userSettings?.normal_voicemail_id || !userSettings?.cheslin_phone_number) {
        console.error('Error fetching user settings:', settingsError);
        toast.error("Saved to database but couldn't update voicemail system");
        return;
      }

      // Now update the voicemail greeting in Bland AI
      const { error: blandError } = await supabase.functions.invoke('update-voicemail', {
        body: {
          voicemailGreeting,
          normalVoicemailId: userSettings.normal_voicemail_id,
          phoneNumber: userSettings.cheslin_phone_number
        }
      });

      if (blandError) {
        console.error('Error updating voicemail in Bland AI:', blandError);
        toast.error("Saved to database but couldn't update voicemail system");
        return;
      }

      toast.success("Voicemail greeting saved and updated successfully");
    } catch (error) {
      console.error('Unexpected error:', error);
      toast.error("Failed to save voicemail greeting");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Card>
      <CardHeader className="p-4 md:p-6">
        <CardTitle className="text-lg md:text-xl">Normal Voicemail System</CardTitle>
        <CardDescription className="text-xs md:text-sm">
          Configure your standard voicemail settings
        </CardDescription>
      </CardHeader>
      <CardContent className="p-4 md:p-6 pt-0 space-y-6">
        <div className="space-y-4">
          <div>
            <label htmlFor="voicemail-greeting" className="text-sm font-medium text-gray-700 mb-1 block">
              Voicemail Greeting
            </label>
            <Textarea
              id="voicemail-greeting"
              placeholder={isLoading ? "Loading..." : "Hi, you've reached my voicemail. Please leave a message after the tone."}
              value={voicemailGreeting}
              onChange={(e) => setVoicemailGreeting(e.target.value)}
              disabled={isLoading || disabled}
              className="min-h-[100px] resize-y"
            />
            <p className="text-xs text-slate-500 mt-1">
              This greeting will be played when someone calls and you don't answer.
            </p>
          </div>
          <Button 
            onClick={saveVoicemailGreeting} 
            disabled={isSaving || disabled}
            size="sm"
          >
            {isSaving ? "Saving..." : "Save Greeting"}
          </Button>
        </div>
        
        <AIStatus 
          isActive={isActive}
          onActivate={onActivate}
          disabled={disabled}
        />
      </CardContent>
    </Card>
  );
}
