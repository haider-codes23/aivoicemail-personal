
import React, { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import AICapabilitiesForm from "./AICapabilitiesForm";
import KeyValuePairInput, { KeyValuePair } from "./KeyValuePairInput";
import BasicInfoSection from "./sections/BasicInfoSection";
import PhoneNumberSection from "./sections/PhoneNumberSection";
import EmailSection from "./sections/EmailSection";
import SubmitButtonSection from "./sections/SubmitButtonSection";
import CreateAccountModal from "./CreateAccountModal";
import TestCallMessage from "./TestCallMessage";
import { validateFormData, FormData } from "./utils/formValidation";
import { useAuth } from "@/contexts/AuthContext";

interface ConfigureAIFormProps {
  onSuccessfulSubmit: () => void;
}

const ConfigureAIForm: React.FC<ConfigureAIFormProps> = ({ onSuccessfulSubmit }) => {
  const { toast } = useToast();
  const { user } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showAccountModal, setShowAccountModal] = useState(false);
  const [showTestCallMessage, setShowTestCallMessage] = useState(false);
  const [configId, setConfigId] = useState<string | null>(null);
  const [selectedBookingSystem, setSelectedBookingSystem] = useState("");
  const [tempFormData, setTempFormData] = useState<FormData | null>(null);
  const [supportKeyValuePairs, setSupportKeyValuePairs] = useState<KeyValuePair[]>([
    { key: "What are your business hours?", value: "We are open Monday to Friday, 9 AM to 5 PM" }
  ]);
  
  const [formData, setFormData] = useState<FormData>({
    businessName: "",
    serviceDescription: "",
    canMakeBooking: false,
    canForwardCall: false,
    canGiveSupport: false,
    phoneNumber: "",
    email: "",
    bookingRequiredInfo: "",
    bookingSystem: "",
    forwardingConditions: "",
    forwardingPhoneNumber: ""
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSwitchChange = (name: string, checked: boolean) => {
    setFormData(prev => ({ ...prev, [name]: checked }));
  };
  
  const handleBookingSystemChange = (value: string) => {
    setSelectedBookingSystem(value);
    setFormData(prev => ({ ...prev, bookingSystem: value }));
  };
  
  const handleSupportKeyValuePairAdd = () => {
    setSupportKeyValuePairs([...supportKeyValuePairs, { key: "", value: "" }]);
  };
  
  const handleSupportKeyValuePairRemove = (index: number) => {
    setSupportKeyValuePairs(supportKeyValuePairs.filter((_, i) => i !== index));
  };
  
  const handleSupportKeyValuePairUpdate = (index: number, field: 'key' | 'value', value: string) => {
    const newPairs = [...supportKeyValuePairs];
    newPairs[index] = { ...newPairs[index], [field]: value };
    setSupportKeyValuePairs(newPairs);
  };

  const saveConfiguration = async () => {
    setIsSubmitting(true);
    
    try {
      // Convert KeyValuePair[] to a plain object for proper JSON serialization
      const supportData = formData.canGiveSupport 
        ? JSON.stringify(supportKeyValuePairs)
        : null;
      
      if (user) {
        // If user is logged in, save configuration with user_id
        const { data, error } = await supabase
          .from('free_configurations')
          .insert({
            business_name: formData.businessName,
            service_description: formData.serviceDescription,
            can_make_booking: formData.canMakeBooking,
            can_forward_call: formData.canForwardCall,
            can_give_support: formData.canGiveSupport,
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
          setConfigId(data.id);
        }
        
        // User is already logged in, show test call message directly
        setShowTestCallMessage(true);
        onSuccessfulSubmit();
      } else {
        // If user is not logged in, store form data temporarily and show account modal
        setTempFormData({...formData});
        setShowAccountModal(true);
      }
      
      toast({
        title: "Configuration received",
        description: user ? "Your AI voicemail replacement has been configured." : "Please create an account to complete configuration.",
        variant: "default"
      });
      
    } catch (error) {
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
    
    if (!validateFormData(formData, supportKeyValuePairs, toast)) {
      return;
    }
    
    saveConfiguration();
  };
  
  const handleAccountCreationComplete = async () => {
    setShowAccountModal(false);
    
    // Now user is logged in, save the configuration data
    if (tempFormData && user) {
      try {
        // Convert KeyValuePair[] to a plain object for proper JSON serialization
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
          setConfigId(data.id);
        }
        
      } catch (error) {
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
            bookingRequiredInfo: formData.bookingRequiredInfo,
            forwardingConditions: formData.forwardingConditions,
            forwardingPhoneNumber: formData.forwardingPhoneNumber
          }}
          selectedBookingSystem={selectedBookingSystem}
          supportKeyValuePairs={supportKeyValuePairs}
          onCapabilityChange={handleSwitchChange}
          onBookingInfoChange={(value) => setFormData(prev => ({ ...prev, bookingRequiredInfo: value }))}
          onBookingSystemChange={handleBookingSystemChange}
          onForwardingConditionsChange={(value) => setFormData(prev => ({ ...prev, forwardingConditions: value }))}
          onForwardingPhoneNumberChange={(value) => setFormData(prev => ({ ...prev, forwardingPhoneNumber: value }))}
          onSupportKeyValuePairAdd={handleSupportKeyValuePairAdd}
          onSupportKeyValuePairRemove={handleSupportKeyValuePairRemove}
          onSupportKeyValuePairUpdate={handleSupportKeyValuePairUpdate}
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
      
      <CreateAccountModal 
        isOpen={showAccountModal} 
        onClose={() => setShowAccountModal(false)}
        onComplete={handleAccountCreationComplete}
      />
      
      {showTestCallMessage && <TestCallMessage />}
    </div>
  );
};

export default ConfigureAIForm;

