
import { useState } from "react";
import { FormData } from "../../utils/formValidation";
import { KeyValuePair } from "../../KeyValuePairInput";

export function useFormState() {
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
    canSpeakDifferentLanguage: false,
    phoneNumber: "",
    email: "",
    bookingRequiredInfo: "",
    bookingSystem: "",
    forwardingConditions: "",
    forwardingPhoneNumber: "",
    voice: "Sarah",
    language: "English"
  });

  return {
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
  };
}
