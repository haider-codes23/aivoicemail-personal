
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface SmsNotificationsCardProps {
  userId: string;
  currentPhoneNumber: string | null;
  enableSmsNotifications: boolean;
  disabled?: boolean;
  onUpdateSettings: () => Promise<any>;
}

export function SmsNotificationsCard({ 
  userId, 
  currentPhoneNumber,
  enableSmsNotifications,
  disabled = false,
  onUpdateSettings 
}: SmsNotificationsCardProps) {
  const [phoneNumber, setPhoneNumber] = useState(currentPhoneNumber || "");
  const [notificationsEnabled, setNotificationsEnabled] = useState(enableSmsNotifications);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const formatPhoneNumber = (phoneNumber: string) => {
    // Remove all non-digit characters except +
    const cleaned = phoneNumber.replace(/[^\d+]/g, '');
    
    // Ensure number starts with +
    if (!cleaned.startsWith('+')) {
      return '+' + cleaned;
    }
    return cleaned;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const formattedPhone = formatPhoneNumber(phoneNumber);
      
      // Update the user settings with the new phone number and toggle state
      const { error } = await supabase
        .from('user_settings')
        .update({ 
          sms_notification_phone_number: formattedPhone,
          enable_sms_notifications: notificationsEnabled
        })
        .eq('user_id', userId);

      if (error) {
        throw new Error(error.message);
      }

      // Refresh the settings to update the UI
      await onUpdateSettings();
      
      toast.success("SMS notification settings updated");
    } catch (error: any) {
      console.error("Error updating SMS notification settings:", error);
      toast.error(error.message || "Failed to update SMS notification settings");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleChange = (checked: boolean) => {
    setNotificationsEnabled(checked);
  };

  return (
    <Card className="mt-6">
      <CardHeader className="p-4 md:p-6">
        <CardTitle className="text-lg md:text-xl">SMS Notifications</CardTitle>
        <CardDescription className="text-xs md:text-sm">
          Get text notifications for calls answered by Cheslin.
        </CardDescription>
      </CardHeader>
      <CardContent className="p-4 md:p-6 pt-0">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="smsPhone" className="text-sm font-medium">
              Phone Number (with country code)
            </label>
            <Input
              id="smsPhone"
              type="tel"
              placeholder="+1 234 567 8900"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              disabled={isSubmitting || disabled}
              pattern="^\+?[1-9]\d{1,14}$"
              title="Please enter a valid phone number with country code (e.g., +12345678900)"
              className="text-xs md:text-sm h-8 md:h-10"
            />
          </div>
          
          <div className="flex items-center justify-between">
            <label htmlFor="enableSms" className="text-sm font-medium">
              Enable SMS Notifications
            </label>
            <Switch
              id="enableSms"
              checked={notificationsEnabled}
              onCheckedChange={handleToggleChange}
              disabled={isSubmitting || disabled}
            />
          </div>
          
          <Button 
            type="submit" 
            disabled={isSubmitting || disabled}
            className="text-xs md:text-sm h-8 md:h-10"
          >
            {isSubmitting ? "Updating..." : "Update Settings"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
