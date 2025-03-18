
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { FormData, validateFormData } from "../../utils/formValidation";
import { KeyValuePair } from "../../KeyValuePairInput";
import { useAuth } from "@/contexts/AuthContext";

interface UseConfigurationSubmitProps {
  formData: FormData;
  supportKeyValuePairs: KeyValuePair[];
  selectedBookingSystem: string;
  tempFormData: FormData | null;
  setTempFormData: React.Dispatch<React.SetStateAction<FormData | null>>;
  setConfigId: React.Dispatch<React.SetStateAction<string | null>>;
  setShowAccountModal: React.Dispatch<React.SetStateAction<boolean>>;
  setShowTestCallMessage: React.Dispatch<React.SetStateAction<boolean>>;
  setIsSubmitting: React.Dispatch<React.SetStateAction<boolean>>;
  onSuccessfulSubmit: () => void;
}

export function useConfigurationSubmit({
  formData,
  supportKeyValuePairs,
  selectedBookingSystem,
  tempFormData,
  setTempFormData,
  setConfigId,
  setShowAccountModal,
  setShowTestCallMessage,
  setIsSubmitting,
  onSuccessfulSubmit
}: UseConfigurationSubmitProps) {
  const { toast } = useToast();
  const { user } = useAuth();

  const saveConfiguration = async () => {
    setIsSubmitting(true);
    
    try {
      console.log("Attempting to save configuration");
      const supportData = formData.canGiveSupport 
        ? JSON.stringify(supportKeyValuePairs)
        : null;
      
      if (user) {
        console.log("User is logged in, saving configuration for user:", user.id);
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
            user_id: user.id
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
        
        setShowTestCallMessage(true);
        onSuccessfulSubmit();
      } else {
        console.log("User not logged in, showing account modal");
        setTempFormData({...formData});
        setShowAccountModal(true);
      }
      
      toast({
        title: "Configuration received",
        description: user ? "Your AI voicemail replacement has been configured." : "Please create an account to complete configuration.",
        variant: "default"
      });
      
    } catch (error) {
      console.error("Failed to save configuration:", error);
      toast({
        title: "Submission failed",
        description: "There was a problem saving your configuration. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log("Form submitted with data:", formData);
    
    if (!validateFormData(formData, supportKeyValuePairs, toast)) {
      console.log("Form validation failed");
      return;
    }
    
    saveConfiguration();
  };
  
  const handleAccountCreationComplete = async () => {
    setShowAccountModal(false);
    
    if (tempFormData && user) {
      try {
        console.log("Account created, saving temp form data for user:", user.id);
        const supportData = tempFormData.canGiveSupport 
          ? JSON.stringify(supportKeyValuePairs)
          : null;
        
        const { data, error } = await supabase
          .from('free_configurations')
          .insert({
            business_name: tempFormData.businessName,
            service_description: tempFormData.serviceDescription,
            can_make_booking: tempFormData.canMakeBooking,
            can_forward_call: tempFormData.canForwardCall,
            can_give_support: tempFormData.canGiveSupport,
            can_speak_different_language: tempFormData.canSpeakDifferentLanguage,
            phone_number: tempFormData.phoneNumber,
            email: tempFormData.email,
            booking_required_info: tempFormData.canMakeBooking ? tempFormData.bookingRequiredInfo : null,
            booking_system: tempFormData.canMakeBooking ? selectedBookingSystem : null,
            forwarding_conditions: tempFormData.canForwardCall ? tempFormData.forwardingConditions : null,
            forwarding_phone_number: tempFormData.canForwardCall ? tempFormData.forwardingPhoneNumber : null,
            support_key_value_pairs: supportData,
            user_id: user.id
          })
          .select('id')
          .single();
          
        if (error) {
          console.error("Error submitting configuration after account creation:", error);
          throw error;
        }
        
        if (data) {
          console.log("Configuration saved successfully after account creation with ID:", data.id);
          setConfigId(data.id);
          
          // Force a page reload to ensure the latest configuration is used
          window.location.reload();
        }
        
      } catch (error) {
        console.error("Failed to save configuration after account creation:", error);
        toast({
          title: "Configuration save failed",
          description: "There was a problem saving your configuration. Please try again.",
          variant: "destructive"
        });
      }
    }
    
    setShowTestCallMessage(true);
    onSuccessfulSubmit();
  };

  return {
    handleSubmit,
    handleAccountCreationComplete
  };
}
