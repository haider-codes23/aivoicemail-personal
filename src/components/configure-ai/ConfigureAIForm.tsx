
import React from "react";
import AICapabilitiesForm from "./AICapabilitiesForm";
import BasicInfoSection from "./sections/BasicInfoSection";
import PhoneNumberSection from "./sections/PhoneNumberSection";
import EmailSection from "./sections/EmailSection";
import SubmitButtonSection from "./sections/SubmitButtonSection";
import FormModalManager from "./components/FormModalManager";
import { useConfigurationForm } from "./hooks/useConfigurationForm";

interface ConfigureAIFormProps {
  onSuccessfulSubmit: () => void;
}

const ConfigureAIForm: React.FC<ConfigureAIFormProps> = ({ onSuccessfulSubmit }) => {
  const {
    formData,
    supportKeyValuePairs,
    selectedBookingSystem,
    isSubmitting,
    showAccountModal,
    showTestCallMessage,
    handleInputChange,
    handleSwitchChange,
    handleBookingSystemChange,
    handleVoiceChange,
    handleLanguageChange,
    handleSupportKeyValuePairAdd,
    handleSupportKeyValuePairRemove,
    handleSupportKeyValuePairUpdate,
    handleSubmit,
    handleAccountCreationComplete,
    setShowAccountModal
  } = useConfigurationForm(onSuccessfulSubmit);

  return (
    <div className="bg-white shadow-lg rounded-lg p-6 md:p-8">
      <form onSubmit={handleSubmit} className="space-y-6">
        <BasicInfoSection 
          businessName={formData.businessName}
          serviceDescription={formData.serviceDescription}
          onInputChange={handleInputChange}
        />
        
        <AICapabilitiesForm
          capabilities={{
            canMakeBooking: formData.canMakeBooking,
            canForwardCall: formData.canForwardCall,
            canGiveSupport: formData.canGiveSupport,
            canSpeakDifferentLanguage: formData.canSpeakDifferentLanguage,
            bookingRequiredInfo: formData.bookingRequiredInfo,
            forwardingConditions: formData.forwardingConditions,
            forwardingPhoneNumber: formData.forwardingPhoneNumber,
            voice: formData.voice,
            language: formData.language
          }}
          selectedBookingSystem={selectedBookingSystem}
          supportKeyValuePairs={supportKeyValuePairs}
          onCapabilityChange={handleSwitchChange}
          onBookingInfoChange={(value) => handleInputChange({ target: { name: 'bookingRequiredInfo', value } } as React.ChangeEvent<HTMLTextAreaElement>)}
          onBookingSystemChange={handleBookingSystemChange}
          onForwardingConditionsChange={(value) => handleInputChange({ target: { name: 'forwardingConditions', value } } as React.ChangeEvent<HTMLTextAreaElement>)}
          onForwardingPhoneNumberChange={(value) => handleInputChange({ target: { name: 'forwardingPhoneNumber', value } } as React.ChangeEvent<HTMLInputElement>)}
          onSupportKeyValuePairAdd={handleSupportKeyValuePairAdd}
          onSupportKeyValuePairRemove={handleSupportKeyValuePairRemove}
          onSupportKeyValuePairUpdate={handleSupportKeyValuePairUpdate}
          onVoiceChange={handleVoiceChange}
          onLanguageChange={handleLanguageChange}
        />
        
        <PhoneNumberSection 
          phoneNumber={formData.phoneNumber}
          onInputChange={handleInputChange}
        />
        
        <EmailSection 
          email={formData.email}
          onInputChange={handleInputChange}
        />
        
        <SubmitButtonSection isSubmitting={isSubmitting} />
      </form>
      
      <FormModalManager
        showAccountModal={showAccountModal}
        showTestCallMessage={showTestCallMessage}
        onModalClose={() => setShowAccountModal(false)}
        onAccountCreationComplete={handleAccountCreationComplete}
      />
    </div>
  );
};

export default ConfigureAIForm;
