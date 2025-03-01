
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { BellRing } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useUserSettings } from "@/hooks/useUserSettings";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";

export default function SMSNotificationsCard() {
  const { userSettings, refetchSettings, isLoading } = useUserSettings();
  const { user } = useAuth(); // Get the current user from auth context
  const [isSaving, setIsSaving] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState(
    userSettings?.sms_notification_phone_number || ""
  );
  const [enabled, setEnabled] = useState(
    userSettings?.enable_sms_notifications || false
  );

  // Update state when settings are loaded
  useState(() => {
    if (userSettings) {
      setPhoneNumber(userSettings.sms_notification_phone_number || "");
      setEnabled(userSettings.enable_sms_notifications || false);
    }
  });

  const handleSave = async () => {
    if (!userSettings || !user) return;
    
    try {
      setIsSaving(true);
      
      // Validate phone number if enabled
      if (enabled && !phoneNumber) {
        toast.error("Please enter a phone number for SMS notifications");
        return;
      }
      
      const { error } = await supabase
        .from("user_settings")
        .update({
          sms_notification_phone_number: phoneNumber || null,
          enable_sms_notifications: enabled
        })
        .eq("user_id", user.id); // Use auth user's ID instead of userSettings.user_id
        
      if (error) throw error;
      
      toast.success("SMS notification settings updated");
      refetchSettings();
    } catch (error) {
      console.error("Failed to update SMS settings:", error);
      toast.error("Failed to update settings");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BellRing className="h-5 w-5" />
            <span>SMS Notifications</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse h-24 bg-gray-100 rounded-md"></div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BellRing className="h-5 w-5" />
          <span>SMS Notifications</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <Label htmlFor="enableSms" className="font-medium">
              Enable SMS Notifications
            </Label>
            <p className="text-sm text-gray-500">
              Get notified via SMS when you receive a new call
            </p>
          </div>
          <Switch
            id="enableSms"
            checked={enabled}
            onCheckedChange={setEnabled}
            disabled={isSaving || !userSettings?.cheslin_phone_number}
          />
        </div>

        {enabled && (
          <div className="space-y-1">
            <Label htmlFor="phoneNumber">Notification Phone Number</Label>
            <Input
              id="phoneNumber"
              placeholder="+1234567890"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              disabled={isSaving || !userSettings?.cheslin_phone_number}
            />
            <p className="text-xs text-gray-500">
              Enter the phone number where you want to receive SMS notifications
            </p>
          </div>
        )}

        {!userSettings?.cheslin_phone_number && (
          <div className="text-sm text-amber-600 bg-amber-50 p-3 rounded-md">
            You need to set up a Cheslin phone number before enabling SMS notifications.
          </div>
        )}

        <Button 
          onClick={handleSave} 
          disabled={isSaving || !userSettings?.cheslin_phone_number}
          className="w-full"
        >
          {isSaving ? "Saving..." : "Save Settings"}
        </Button>
      </CardContent>
    </Card>
  );
}
