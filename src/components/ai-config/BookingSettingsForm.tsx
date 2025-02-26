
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
}

interface BookingSettingsFormProps {
  serviceDescription: string;
  requiredInfo: string;
  openingHours: string;
  notificationPhone: string;
  notificationEmail: string;
  userId: string;
  onUpdate: (options?: RefetchOptions | undefined) => Promise<QueryObserverResult<UserSettings, Error>>;
  disabled?: boolean;
}

export function BookingSettingsForm({ 
  serviceDescription: initialServiceDescription,
  requiredInfo: initialRequiredInfo,
  openingHours: initialOpeningHours,
  notificationPhone: initialNotificationPhone,
  notificationEmail: initialNotificationEmail,
  userId, 
  onUpdate,
  disabled 
}: BookingSettingsFormProps) {
  const [serviceDescription, setServiceDescription] = useState(initialServiceDescription);
  const [requiredInfo, setRequiredInfo] = useState(initialRequiredInfo);
  const [openingHours, setOpeningHours] = useState(initialOpeningHours);
  const [notificationPhone, setNotificationPhone] = useState(initialNotificationPhone);
  const [notificationEmail, setNotificationEmail] = useState(initialNotificationEmail);
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    setServiceDescription(initialServiceDescription);
    setRequiredInfo(initialRequiredInfo);
    setOpeningHours(initialOpeningHours);
    setNotificationPhone(initialNotificationPhone);
    setNotificationEmail(initialNotificationEmail);
  }, [initialServiceDescription, initialRequiredInfo, initialOpeningHours, initialNotificationPhone, initialNotificationEmail]);

  const handleUpdate = async () => {
    if (!notificationPhone && !notificationEmail) {
      toast.error("Please provide at least one notification method (phone or email)");
      return;
    }

    setIsUpdating(true);
    try {
      const { error } = await supabase
        .from('user_settings')
        .update({
          booking_service_description: serviceDescription,
          booking_required_info: requiredInfo,
          booking_opening_hours: openingHours,
          booking_notification_phone: notificationPhone || null,
          booking_notification_email: notificationEmail || null
        })
        .eq('user_id', userId);

      if (error) throw error;
      
      toast.success("Booking settings updated successfully");
      await onUpdate();
    } catch (error) {
      console.error('Error updating booking settings:', error);
      toast.error("Failed to update booking settings");
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <Card className="mt-4">
      <CardContent className="p-4 space-y-4">
        <div className="space-y-2">
          <label htmlFor="serviceDescription" className="text-sm font-medium text-gray-700">
            Description of the service customers can book (e.g. Restaurant, Mechanic)
          </label>
          <Input
            id="serviceDescription"
            placeholder="Enter your service description"
            value={serviceDescription}
            onChange={(e) => setServiceDescription(e.target.value)}
            disabled={disabled}
          />
        </div>
        <div className="space-y-2">
          <label htmlFor="requiredInfo" className="text-sm font-medium text-gray-700">
            Information Required from the Customer (e.g. Booking date and time; Number of guests; Name)
          </label>
          <Input
            id="requiredInfo"
            placeholder="Enter required information"
            value={requiredInfo}
            onChange={(e) => setRequiredInfo(e.target.value)}
            disabled={disabled}
          />
        </div>
        <div className="space-y-2">
          <label htmlFor="openingHours" className="text-sm font-medium text-gray-700">
            Opening Hours
          </label>
          <Input
            id="openingHours"
            placeholder="Enter your opening hours"
            value={openingHours}
            onChange={(e) => setOpeningHours(e.target.value)}
            disabled={disabled}
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">
            How should we notify you of new bookings?
          </label>
          <div className="space-y-3">
            <Input
              id="notificationPhone"
              placeholder="Enter phone number for notifications"
              value={notificationPhone}
              onChange={(e) => setNotificationPhone(e.target.value)}
              disabled={disabled}
              type="tel"
            />
            <Input
              id="notificationEmail"
              placeholder="Enter email for notifications"
              value={notificationEmail}
              onChange={(e) => setNotificationEmail(e.target.value)}
              disabled={disabled}
              type="email"
            />
          </div>
          <p className="text-sm text-gray-500">At least one notification method is required</p>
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
