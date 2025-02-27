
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

  useEffect(() => {
    setServiceDescription(initialServiceDescription);
    setRequiredInfo(initialRequiredInfo);
    setOpeningHours(initialOpeningHours);
  }, [initialServiceDescription, initialRequiredInfo, initialOpeningHours]);

  const updateBlandAIPathway = async (
    userId: string,
    phoneNumber: string,
    greeting: string,
    serviceDescription: string,
    requiredInfo: string,
    openingHours: string,
    knowledgebaseId: string | null,
    pathwayId: string | null
  ) => {
    try {
      const { error } = await supabase.functions.invoke('update-bland-pathway', {
        body: {
          userId,
          phoneNumber,
          greeting,
          serviceDescription,
          requiredInfo,
          openingHours,
          knowledgebaseId,
          pathwayId
        }
      });

      if (error) {
        console.error('Error updating Bland AI pathway:', error);
        throw error;
      }
      
      console.log('Successfully updated Bland AI pathway');
    } catch (error) {
      console.error('Failed to update Bland AI pathway:', error);
      throw error;
    }
  };

  const handleUpdate = async () => {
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
      
      // Fetch user settings to get phone number, greeting, and knowledgebase ID
      const { data: userSettings, error: settingsError } = await supabase
        .from('user_settings')
        .select('cheslin_phone_number, basic_capabilities_greeting, basic_knowledgebase_id, pathway_id')
        .eq('user_id', userId)
        .single();
      
      if (settingsError) {
        console.error('Error fetching user settings:', settingsError);
        throw new Error('Failed to fetch user settings');
      }
      
      // If user has a phone number, update their Bland AI pathway
      if (userSettings?.cheslin_phone_number) {
        await updateBlandAIPathway(
          userId,
          userSettings.cheslin_phone_number,
          userSettings.basic_capabilities_greeting || '',
          serviceDescription,
          requiredInfo,
          openingHours,
          userSettings.basic_knowledgebase_id,
          userSettings.pathway_id
        );
      }
      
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
            Service Description (What services do you provide?)
          </label>
          <Textarea
            id="serviceDescription"
            placeholder="Enter a description of your service"
            value={serviceDescription}
            onChange={(e) => setServiceDescription(e.target.value)}
            className="min-h-[100px]"
            disabled={disabled}
          />
        </div>
        
        <div className="space-y-2">
          <label htmlFor="requiredInfo" className="text-sm font-medium text-gray-700">
            Required Information (What info do you need from customers?)
          </label>
          <Textarea
            id="requiredInfo"
            placeholder="Enter required information"
            value={requiredInfo}
            onChange={(e) => setRequiredInfo(e.target.value)}
            className="min-h-[100px]"
            disabled={disabled}
          />
        </div>
        
        <div className="space-y-2">
          <label htmlFor="openingHours" className="text-sm font-medium text-gray-700">
            Opening Hours
          </label>
          <Textarea
            id="openingHours"
            placeholder="Enter your opening hours"
            value={openingHours}
            onChange={(e) => setOpeningHours(e.target.value)}
            className="min-h-[100px]"
            disabled={disabled}
          />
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
