
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { BellRing, AlertCircle, Mail } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { UserSettings } from "@/types/ai-config";
import { toast } from "sonner";
import { Separator } from "@/components/ui/separator";

interface NotificationsCardProps {
  userId: string;
  currentPhoneNumber: string | null;
  enableSmsNotifications: boolean;
  currentEmail: string | null;
  enableEmailNotifications: boolean;
  onUpdateSettings: () => void;
  disabled?: boolean;
}

export function NotificationsCard({
  userId,
  currentPhoneNumber,
  enableSmsNotifications,
  currentEmail,
  enableEmailNotifications,
  onUpdateSettings,
  disabled = false
}: NotificationsCardProps) {
  const [phoneNumber, setPhoneNumber] = useState(currentPhoneNumber || "");
  const [email, setEmail] = useState(currentEmail || "");
  const [smsEnabled, setSmsEnabled] = useState(enableSmsNotifications);
  const [emailEnabled, setEmailEnabled] = useState(enableEmailNotifications);
  const [isSaving, setIsSaving] = useState(false);

  // Update local state when props change
  useEffect(() => {
    setPhoneNumber(currentPhoneNumber || "");
    setSmsEnabled(enableSmsNotifications);
    setEmail(currentEmail || "");
    setEmailEnabled(enableEmailNotifications);
  }, [currentPhoneNumber, enableSmsNotifications, currentEmail, enableEmailNotifications]);

  const handleSave = async () => {
    if (!userId) return;
    
    try {
      setIsSaving(true);
      
      // Validate inputs
      if (smsEnabled && !phoneNumber) {
        toast.error("Please enter a phone number for SMS notifications");
        return;
      }
      
      if (emailEnabled && !email) {
        toast.error("Please enter an email address for email notifications");
        return;
      }
      
      // Validate phone number format with a basic check
      if (smsEnabled && phoneNumber) {
        const phoneRegex = /^\+?[1-9]\d{1,14}$/;
        if (!phoneRegex.test(phoneNumber)) {
          toast.error("Please enter a valid phone number in E.164 format (e.g., +1234567890)");
          return;
        }
      }
      
      // Validate email format
      if (emailEnabled && email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
          toast.error("Please enter a valid email address");
          return;
        }
      }
      
      const { error } = await supabase
        .from("user_settings")
        .update({
          sms_notification_phone_number: smsEnabled ? phoneNumber : null,
          enable_sms_notifications: smsEnabled,
          notification_email: emailEnabled ? email : null,
          enable_email_notifications: emailEnabled
        })
        .eq("user_id", userId);
        
      if (error) throw error;
      
      toast.success("Notification settings updated");
      onUpdateSettings();
    } catch (error) {
      console.error("Failed to update notification settings:", error);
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
          <span>Notification Settings</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* SMS Notifications Section */}
        <div className="space-y-4">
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
              checked={smsEnabled}
              onCheckedChange={setSmsEnabled}
              disabled={isSaving || disabled}
            />
          </div>

          {smsEnabled && (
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
        </div>

        <Separator />

        {/* Email Notifications Section */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="enableEmail" className="font-medium">
                Enable Email Notifications
              </Label>
              <p className="text-sm text-gray-500">
                Get notified via email when you receive a new call
              </p>
            </div>
            <Switch
              id="enableEmail"
              checked={emailEnabled}
              onCheckedChange={setEmailEnabled}
              disabled={isSaving || disabled}
            />
          </div>

          {emailEnabled && (
            <div className="space-y-1">
              <Label htmlFor="email">Notification Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="your@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isSaving || disabled}
              />
              <p className="text-xs text-gray-500">
                Enter the email address where you want to receive notifications
              </p>
            </div>
          )}
        </div>

        {disabled && (
          <div className="text-sm text-amber-600 bg-amber-50 p-3 rounded-md flex items-start gap-2">
            <AlertCircle className="h-5 w-5 flex-shrink-0 mt-0.5" />
            <span>You need to set up a Cheslin phone number before enabling notifications.</span>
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
