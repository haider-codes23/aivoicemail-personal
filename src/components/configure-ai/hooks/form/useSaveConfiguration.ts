
import { FormData } from "../../utils/formValidation";
import { KeyValuePair } from "../../KeyValuePairInput";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

interface UseSaveConfigurationProps {
  formData: FormData;
  supportKeyValuePairs: KeyValuePair[];
  selectedBookingSystem: string;
  setConfigId: React.Dispatch<React.SetStateAction<string | null>>;
  setIsSubmitting: React.Dispatch<React.SetStateAction<boolean>>;
  onSuccess: () => void;
}

export function useSaveConfiguration({
  formData,
  supportKeyValuePairs,
  selectedBookingSystem,
  setConfigId,
  setIsSubmitting,
  onSuccess
}: UseSaveConfigurationProps) {
  const { toast } = useToast();
  const { user } = useAuth();

  const saveConfigurationForUser = async (userId: string) => {
    console.log("Saving configuration for user:", userId);
    const supportData = formData.canGiveSupport 
      ? JSON.stringify(supportKeyValuePairs)
      : null;
    
    try {
      const { data, error } = await supabase
        .from('free_configurations')
        .insert({
          business_name: formData.businessName,
          service_description: formData.serviceDescription,
          can_make_booking: formData.canMakeBooking,
          can_forward_call: formData.canForwardCall,
          can_give_support: formData.canGiveSupport,
          can_speak_different_language: formData.canSpeakDifferentLanguage,
          phone_number: formData.phoneNumber,
          email: formData.email,
          booking_required_info: formData.canMakeBooking ? formData.bookingRequiredInfo : null,
          booking_system: formData.canMakeBooking ? selectedBookingSystem : null,
          forwarding_conditions: formData.canForwardCall ? formData.forwardingConditions : null,
          forwarding_phone_number: formData.canForwardCall ? formData.forwardingPhoneNumber : null,
          support_key_value_pairs: supportData,
          user_id: userId
        })
        .select('id')
        .single();
        
      if (error) {
        console.error("Error submitting configuration:", error);
        throw error;
      }
      
      if (data) {
        console.log("Configuration saved successfully with ID:", data.id);
        setConfigId(data.id);
        
        // Force a page reload to ensure the latest configuration is used
        window.location.reload();
      }
      
      onSuccess();
      
      return true;
    } catch (error) {
      console.error("Failed to save configuration:", error);
      toast({
        title: "Submission failed",
        description: "There was a problem saving your configuration. Please try again.",
        variant: "destructive"
      });
      
      return false;
    }
  };

  return { saveConfigurationForUser };
}
