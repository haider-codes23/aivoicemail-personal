
import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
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

interface BookingSettingsFormProps {
  serviceDescription: string;
  requiredInfo: string;
  openingHours: string;
  userId: string;
  onUpdate: (options?: RefetchOptions | undefined) => Promise<QueryObserverResult<UserSettings, Error>>;
  disabled?: boolean;
}

export function BookingSettingsForm({ 
  serviceDescription: initialServiceDescription, 
  requiredInfo: initialRequiredInfo,
  openingHours: initialOpeningHours,
  userId, 
  onUpdate,
  disabled
}: BookingSettingsFormProps) {
  const [serviceDescription, setServiceDescription] = useState(initialServiceDescription);
  const [requiredInfo, setRequiredInfo] = useState(initialRequiredInfo);
  const [openingHours, setOpeningHours] = useState(initialOpeningHours);
  const [isUpdating, setIsUpdating] = useState(false);
  const [errors, setErrors] = useState<{
    serviceDescription?: string;
    requiredInfo?: string;
    openingHours?: string;
  }>({});

  useEffect(() => {
    setServiceDescription(initialServiceDescription);
    setRequiredInfo(initialRequiredInfo);
    setOpeningHours(initialOpeningHours);
  }, [initialServiceDescription, initialRequiredInfo, initialOpeningHours]);

  const validateForm = () => {
    const newErrors: {
      serviceDescription?: string;
      requiredInfo?: string;
      openingHours?: string;
    } = {};

    if (!serviceDescription.trim()) {
      newErrors.serviceDescription = "Service description is required";
    }
    
    if (!requiredInfo.trim()) {
      newErrors.requiredInfo = "Required information is required";
    }

    if (!openingHours.trim()) {
      newErrors.openingHours = "Opening hours are required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const updateBlandAIPathway = async (userId: string, serviceDescription: string, requiredInfo: string, openingHours: string) => {
    try {
      const { error } = await supabase.functions.invoke('update-bland-booking-pathway', {
        body: {
          userId,
          serviceDescription,
          requiredInfo,
          openingHours
        }
      });

      if (error) {
        console.error('Error updating Bland AI pathway:', error);
        throw new Error('Failed to update Bland AI pathway');
      }
      
      console.log('Successfully updated Bland AI pathway');
    } catch (error) {
      console.error('Error in updateBlandAIPathway:', error);
      throw error;
    }
  };

  const handleUpdate = async () => {
    if (!validateForm()) {
      toast.error("Please fill in all required fields");
      return;
    }

    setIsUpdating(true);
    try {
      // Update user settings in database
      const { error } = await supabase
        .from('user_settings')
        .update({
          booking_service_description: serviceDescription,
          booking_required_info: requiredInfo,
          booking_opening_hours: openingHours
        })
        .eq('user_id', userId);

      if (error) throw error;
      
      // Update Bland AI pathway with the new values
      await updateBlandAIPathway(userId, serviceDescription, requiredInfo, openingHours);
      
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
      <CardContent className="p-4 space-y-6">
        <div className="space-y-2">
          <label htmlFor="serviceDescription" className="text-sm font-medium text-gray-700">
            Service Description (What services do you provide?) <span className="text-red-500">*</span>
          </label>
          <Textarea
            id="serviceDescription"
            placeholder="Enter a description of your service"
            value={serviceDescription}
            onChange={(e) => setServiceDescription(e.target.value)}
            className={`min-h-[100px] ${errors.serviceDescription ? "border-red-500" : ""}`}
            disabled={disabled}
            required
          />
          {errors.serviceDescription && (
            <p className="text-red-500 text-xs mt-1">{errors.serviceDescription}</p>
          )}
        </div>
        
        <div className="space-y-2">
          <label htmlFor="requiredInfo" className="text-sm font-medium text-gray-700">
            Required Information (What info do you need from customers?) <span className="text-red-500">*</span>
          </label>
          <Textarea
            id="requiredInfo"
            placeholder="Enter required information"
            value={requiredInfo}
            onChange={(e) => setRequiredInfo(e.target.value)}
            className={`min-h-[100px] ${errors.requiredInfo ? "border-red-500" : ""}`}
            disabled={disabled}
            required
          />
          {errors.requiredInfo && (
            <p className="text-red-500 text-xs mt-1">{errors.requiredInfo}</p>
          )}
        </div>
        
        <div className="space-y-2">
          <label htmlFor="openingHours" className="text-sm font-medium text-gray-700">
            Opening Hours <span className="text-red-500">*</span>
          </label>
          <Textarea
            id="openingHours"
            placeholder="Enter your opening hours"
            value={openingHours}
            onChange={(e) => setOpeningHours(e.target.value)}
            className={`min-h-[100px] ${errors.openingHours ? "border-red-500" : ""}`}
            disabled={disabled}
            required
          />
          {errors.openingHours && (
            <p className="text-red-500 text-xs mt-1">{errors.openingHours}</p>
          )}
        </div>
        
        <Button
          onClick={handleUpdate}
          disabled={isUpdating || disabled}
          className="w-full"
        >
          {isUpdating ? "Updating..." : "Update Details"}
        </Button>
      </CardContent>
    </Card>
  );
}
