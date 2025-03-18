
import { useState } from "react";
import { FormData } from "../../utils/formValidation";
import { KeyValuePair } from "../../KeyValuePairInput";
import { useAuth } from "@/contexts/AuthContext";
import { useSaveConfiguration } from "./useSaveConfiguration";

interface UseAccountCreationProps {
  formData: FormData;
  supportKeyValuePairs: KeyValuePair[];
  selectedBookingSystem: string;
  setShowAccountModal: React.Dispatch<React.SetStateAction<boolean>>;
  setShowTestCallMessage: React.Dispatch<React.SetStateAction<boolean>>;
  setConfigId: React.Dispatch<React.SetStateAction<string | null>>;
  setIsSubmitting: React.Dispatch<React.SetStateAction<boolean>>;
  setTempFormData: React.Dispatch<React.SetStateAction<FormData | null>>;
  onSuccessfulSubmit: () => void;
}

export function useAccountCreation({
  formData,
  supportKeyValuePairs,
  selectedBookingSystem,
  setShowAccountModal,
  setShowTestCallMessage,
  setConfigId,
  setIsSubmitting,
  setTempFormData,
  onSuccessfulSubmit
}: UseAccountCreationProps) {
  const { user } = useAuth();
  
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

  const handleTempFormSubmission = async () => {
    if (user) {
      try {
        await saveConfigurationForUser(user.id);
      } finally {
        setTempFormData(null);
      }
    }
  };

  const handleAccountCreationComplete = async () => {
    setShowAccountModal(false);
    
    if (user) {
      await handleTempFormSubmission();
    }
  };

  return {
    handleAccountCreationComplete,
    setTempFormData
  };
}
