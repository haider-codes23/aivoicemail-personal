
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { FormData, validateFormData } from "../../utils/formValidation";
import { KeyValuePair } from "../../KeyValuePairInput";
import { useAuth } from "@/contexts/AuthContext";
import { useSaveConfiguration } from "./useSaveConfiguration";
import { useAccountCreation } from "./useAccountCreation";

interface UseSubmitHandlerProps {
  formData: FormData;
  supportKeyValuePairs: KeyValuePair[];
  selectedBookingSystem: string;
  setShowAccountModal: React.Dispatch<React.SetStateAction<boolean>>;
  setShowTestCallMessage: React.Dispatch<React.SetStateAction<boolean>>;
  setConfigId: React.Dispatch<React.SetStateAction<string | null>>;
  setIsSubmitting: React.Dispatch<React.SetStateAction<boolean>>;
  onSuccessfulSubmit: () => void;
}

export function useSubmitHandler({
  formData,
  supportKeyValuePairs,
  selectedBookingSystem,
  setShowAccountModal,
  setShowTestCallMessage,
  setConfigId,
  setIsSubmitting,
  onSuccessfulSubmit
}: UseSubmitHandlerProps) {
  const { toast } = useToast();
  const { user } = useAuth();
  const [tempFormData, setTempFormData] = useState<FormData | null>(null);

  const { saveConfigurationForUser } = useSaveConfiguration({
    formData,
    supportKeyValuePairs,
    selectedBookingSystem,
    setConfigId,
    setIsSubmitting,
    onSuccess: () => {
      setShowTestCallMessage(true);
      onSuccessfulSubmit();
    }
  });

  const { handleAccountCreationComplete } = useAccountCreation({
    formData,
    supportKeyValuePairs,
    selectedBookingSystem,
    setShowAccountModal,
    setShowTestCallMessage,
    setConfigId,
    setIsSubmitting,
    setTempFormData,
    onSuccessfulSubmit
  });

  const saveConfiguration = async () => {
    setIsSubmitting(true);
    
    try {
      console.log("Attempting to save configuration");
      
      if (user) {
        console.log("User is logged in, saving configuration for user:", user.id);
        await saveConfigurationForUser(user.id);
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

  return {
    handleSubmit,
    handleAccountCreationComplete,
    tempFormData
  };
}
