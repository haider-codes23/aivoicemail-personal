
import { useFormState } from "./form/useFormState";
import { useFormHandlers } from "./form/useFormHandlers";
import { useConfigurationSubmit } from "./form/useConfigurationSubmit";

export function useConfigurationForm(onSuccessfulSubmit: () => void) {
  const {
    isSubmitting,
    setIsSubmitting,
    showAccountModal,
    setShowAccountModal,
    showTestCallMessage,
    setShowTestCallMessage,
    configId,
    setConfigId,
    selectedBookingSystem,
    setSelectedBookingSystem,
    tempFormData,
    setTempFormData,
    supportKeyValuePairs,
    setSupportKeyValuePairs,
    formData,
    setFormData
  } = useFormState();

  const {
    handleInputChange,
    handleSwitchChange,
    handleBookingSystemChange,
    handleSupportKeyValuePairAdd,
    handleSupportKeyValuePairRemove,
    handleSupportKeyValuePairUpdate
  } = useFormHandlers(
    formData, 
    setFormData, 
    setSupportKeyValuePairs, 
    setSelectedBookingSystem
  );

  const {
    handleSubmit,
    handleAccountCreationComplete
  } = useConfigurationSubmit({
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
  });

  return {
    formData,
    supportKeyValuePairs,
    selectedBookingSystem,
    isSubmitting,
    showAccountModal,
    showTestCallMessage,
    handleInputChange,
    handleSwitchChange,
    handleBookingSystemChange,
    handleSupportKeyValuePairAdd,
    handleSupportKeyValuePairRemove,
    handleSupportKeyValuePairUpdate,
    handleSubmit,
    handleAccountCreationComplete,
    setShowAccountModal
  };
}
