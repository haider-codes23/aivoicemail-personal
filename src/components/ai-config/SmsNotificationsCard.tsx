
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { BellRing, AlertCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { UserSettings } from "@/types/ai-config";
import { toast } from "sonner";

interface SmsNotificationsCardProps {
  userId: string;
  currentPhoneNumber: string | null;
  enableSmsNotifications: boolean;
  onUpdateSettings: () => void;
  disabled?: boolean;
}

export function SmsNotificationsCard({
  userId,
  currentPhoneNumber,
  enableSmsNotifications,
  onUpdateSettings,
  disabled = false
}: SmsNotificationsCardProps) {
  const [phoneNumber, setPhoneNumber] = useState(currentPhoneNumber || "");
  const [enabled, setEnabled] = useState(enableSmsNotifications);
  const [isSaving, setIsSaving] = useState(false);

  // Update local state when props change
  useEffect(() => {
    setPhoneNumber(currentPhoneNumber || "");
    setEnabled(enableSmsNotifications);
  }, [currentPhoneNumber, enableSmsNotifications]);

  const handleSave = async () => {
    if (!userId) return;
    
    try {
      setIsSaving(true);
      
      // Validate phone number if enabled
      if (enabled && !phoneNumber) {
        toast.error("Please enter a phone number for SMS notifications");
        return;
      }
      
      // Validate phone number format with a basic check
      if (enabled && phoneNumber) {
        const phoneRegex = /^\+?[1-9]\d{1,14}$/;
        if (!phoneRegex.test(phoneNumber)) {
          toast.error("Please enter a valid phone number in E.164 format (e.g., +1234567890)");
          return;
        }
      }
      
      const { error } = await supabase
        .from("user_settings")
        .update({
          sms_notification_phone_number: phoneNumber || null,
          enable_sms_notifications: enabled
        })
        .eq("user_id", userId);
        
      if (error) throw error;
      
      toast.success("SMS notification settings updated");
      onUpdateSettings();
    } catch (error) {
      console.error("Failed to update SMS settings:", error);
      toast.error("Failed to update settings");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Card className="mt-6">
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
            disabled={isSaving || disabled}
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
              disabled={isSaving || disabled}
            />
            <p className="text-xs text-gray-500">
              Enter the phone number where you want to receive SMS notifications (in E.164 format, e.g., +1234567890)
            </p>
          </div>
        )}

        {disabled && (
          <div className="text-sm text-amber-600 bg-amber-50 p-3 rounded-md flex items-start gap-2">
            <AlertCircle className="h-5 w-5 flex-shrink-0 mt-0.5" />
            <span>You need to set up a Cheslin phone number before enabling SMS notifications.</span>
          </div>
        )}

        <Button 
          onClick={handleSave} 
          disabled={isSaving || disabled}
          className="w-full"
        >
          {isSaving ? "Saving..." : "Save Settings"}
        </Button>
      </CardContent>
    </Card>
  );
}
