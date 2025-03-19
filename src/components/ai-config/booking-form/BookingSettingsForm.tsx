
import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { BookingSettingsFormProps, FormErrors } from "./types";
import { BookingFormFields } from "./BookingFormFields";
import { validateBookingForm } from "./validator";
import { updateBookingSettings, updateBlandAIPathway } from "./bookingService";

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
  const [errors, setErrors] = useState<FormErrors>({});

  useEffect(() => {
    setServiceDescription(initialServiceDescription);
    setRequiredInfo(initialRequiredInfo);
    setOpeningHours(initialOpeningHours);
  }, [initialServiceDescription, initialRequiredInfo, initialOpeningHours]);

  const handleUpdate = async () => {
    const formValues = { serviceDescription, requiredInfo, openingHours };
    const validationErrors = validateBookingForm(formValues);
    
    setErrors(validationErrors);
    
    if (Object.keys(validationErrors).length > 0) {
      toast.error("Please fill in all required fields");
      return;
    }

    setIsUpdating(true);
    try {
      // Update user settings in database
      await updateBookingSettings(userId, serviceDescription, requiredInfo, openingHours);
      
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
        <BookingFormFields
          serviceDescription={serviceDescription}
          setServiceDescription={setServiceDescription}
          requiredInfo={requiredInfo}
          setRequiredInfo={setRequiredInfo}
          openingHours={openingHours}
          setOpeningHours={setOpeningHours}
          errors={errors}
          disabled={disabled}
        />
        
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
