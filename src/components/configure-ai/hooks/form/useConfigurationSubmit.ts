
import { useSubmitHandler } from "./useSubmitHandler";
import { FormData } from "../../utils/formValidation";
import { KeyValuePair } from "../../KeyValuePairInput";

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
  const {
    handleSubmit,
    handleAccountCreationComplete
  } = useSubmitHandler({
    formData,
    supportKeyValuePairs,
    selectedBookingSystem,
    setShowAccountModal,
    setShowTestCallMessage,
    setConfigId,
    setIsSubmitting,
    onSuccessfulSubmit
  });

  return {
    handleSubmit,
    handleAccountCreationComplete
  };
}
