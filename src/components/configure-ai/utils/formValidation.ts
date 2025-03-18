
import { KeyValuePair } from "../KeyValuePairInput";
import { useToast } from "@/hooks/use-toast";

export interface FormData {
  businessName: string;
  serviceDescription: string;
  canMakeBooking: boolean;
  canForwardCall: boolean;
  canGiveSupport: boolean;
  canSpeakDifferentLanguage: boolean;
  phoneNumber: string;
  email: string;
  bookingRequiredInfo: string;
  bookingSystem: string;
  forwardingConditions: string;
  forwardingPhoneNumber: string;
  voice?: string;
  language?: string;
}

export const validatePhoneNumber = (phoneNumber: string): boolean => {
  // Basic phone number validation
  const phoneRegex = /^\+?[0-9\s\-\(\)]+$/;
  return phoneRegex.test(phoneNumber);
};

export const validateEmail = (email: string): boolean => {
  // Basic email validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const validateFormData = (
  formData: FormData, 
  supportKeyValuePairs: KeyValuePair[],
  toast: ReturnType<typeof useToast>["toast"]
): boolean => {
  if (!formData.businessName || !formData.serviceDescription || !formData.phoneNumber || !formData.email) {
    toast({
      title: "Missing information",
      description: "Please fill in all required fields.",
      variant: "destructive"
    });
    return false;
  }
  
  if (!validatePhoneNumber(formData.phoneNumber)) {
    toast({
      title: "Invalid phone number",
      description: "Please enter a valid phone number.",
      variant: "destructive"
    });
    return false;
  }

  if (!validateEmail(formData.email)) {
    toast({
      title: "Invalid email",
      description: "Please enter a valid email address.",
      variant: "destructive"
    });
    return false;
  }
  
  // Validate booking fields if booking is enabled
  if (formData.canMakeBooking && !formData.bookingRequiredInfo) {
    toast({
      title: "Missing booking information",
      description: "Please specify what information is required to make a booking.",
      variant: "destructive"
    });
    return false;
  }
  
  // Validate forwarding fields if forwarding is enabled
  if (formData.canForwardCall) {
    if (!formData.forwardingConditions) {
      toast({
        title: "Missing forwarding conditions",
        description: "Please specify when the AI should forward calls.",
        variant: "destructive"
      });
      return false;
    }
    
    if (!formData.forwardingPhoneNumber) {
      toast({
        title: "Missing forwarding phone number",
        description: "Please provide a phone number to forward calls to.",
        variant: "destructive"
      });
      return false;
    }
    
    if (!validatePhoneNumber(formData.forwardingPhoneNumber)) {
      toast({
        title: "Invalid forwarding phone number",
        description: "Please enter a valid phone number for forwarding.",
        variant: "destructive"
      });
      return false;
    }
  }
  
  // Validate support key-value pairs if support is enabled
  if (formData.canGiveSupport) {
    const hasEmptyPairs = supportKeyValuePairs.some(pair => !pair.key.trim() || !pair.value.trim());
    if (hasEmptyPairs) {
      toast({
        title: "Incomplete support information",
        description: "Please fill in all customer support questions and answers.",
        variant: "destructive"
      });
      return false;
    }
  }
  
  // Validate language selection if language capability is enabled
  if (formData.canSpeakDifferentLanguage) {
    if (!formData.voice) {
      toast({
        title: "Missing voice selection",
        description: "Please select a voice for your AI.",
        variant: "destructive"
      });
      return false;
    }
    
    if (!formData.language) {
      toast({
        title: "Missing language selection",
        description: "Please select a default language for your AI.",
        variant: "destructive"
      });
      return false;
    }
  }
  
  return true;
};
