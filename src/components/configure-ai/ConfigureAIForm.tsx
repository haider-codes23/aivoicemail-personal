
import React, { useState } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import AICapabilitiesForm from "./AICapabilitiesForm";
import { supabase } from "@/integrations/supabase/client";

interface ConfigureAIFormProps {
  onSuccessfulSubmit: () => void;
}

const ConfigureAIForm: React.FC<ConfigureAIFormProps> = ({ onSuccessfulSubmit }) => {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedBookingSystem, setSelectedBookingSystem] = useState("");
  
  const [formData, setFormData] = useState({
    businessName: "",
    serviceDescription: "",
    canMakeBooking: false,
    canForwardCall: false,
    canGiveSupport: false,
    phoneNumber: "",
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
  
  const validatePhoneNumber = (phoneNumber: string) => {
    // Basic phone number validation
    const phoneRegex = /^\+?[0-9\s\-\(\)]+$/;
    return phoneRegex.test(phoneNumber);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.businessName || !formData.serviceDescription || !formData.phoneNumber) {
      toast({
        title: "Missing information",
        description: "Please fill in all required fields.",
        variant: "destructive"
      });
      return;
    }
    
    if (!validatePhoneNumber(formData.phoneNumber)) {
      toast({
        title: "Invalid phone number",
        description: "Please enter a valid phone number.",
        variant: "destructive"
      });
      return;
    }
    
    // Validate booking fields if booking is enabled
    if (formData.canMakeBooking && !formData.bookingRequiredInfo) {
      toast({
        title: "Missing booking information",
        description: "Please specify what information is required to make a booking.",
        variant: "destructive"
      });
      return;
    }
    
    // Validate forwarding fields if forwarding is enabled
    if (formData.canForwardCall) {
      if (!formData.forwardingConditions) {
        toast({
          title: "Missing forwarding conditions",
          description: "Please specify when the AI should forward calls.",
          variant: "destructive"
        });
        return;
      }
      
      if (!formData.forwardingPhoneNumber) {
        toast({
          title: "Missing forwarding phone number",
          description: "Please provide a phone number to forward calls to.",
          variant: "destructive"
        });
        return;
      }
      
      if (!validatePhoneNumber(formData.forwardingPhoneNumber)) {
        toast({
          title: "Invalid forwarding phone number",
          description: "Please enter a valid phone number for forwarding.",
          variant: "destructive"
        });
        return;
      }
    }
    
    setIsSubmitting(true);
    
    try {
      const { error } = await supabase
        .from('free_configurations')
        .insert({
          business_name: formData.businessName,
          service_description: formData.serviceDescription,
          can_make_booking: formData.canMakeBooking,
          can_forward_call: formData.canForwardCall,
          can_give_support: formData.canGiveSupport,
          phone_number: formData.phoneNumber,
          booking_required_info: formData.canMakeBooking ? formData.bookingRequiredInfo : null,
          booking_system: formData.canMakeBooking ? selectedBookingSystem : null,
          forwarding_conditions: formData.canForwardCall ? formData.forwardingConditions : null,
          forwarding_phone_number: formData.canForwardCall ? formData.forwardingPhoneNumber : null
        });
        
      if (error) {
        console.error("Error submitting configuration:", error);
        throw error;
      }
      
      onSuccessfulSubmit();
      toast({
        title: "Configuration saved",
        description: "Your AI voicemail replacement has been configured.",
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

  return (
    <div className="bg-white shadow-lg rounded-lg p-6 md:p-8">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="businessName" className="text-base">Business Name</Label>
          <Input 
            id="businessName"
            name="businessName"
            value={formData.businessName}
            onChange={handleInputChange}
            placeholder="Enter your business name"
            className="w-full"
            required
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="serviceDescription" className="text-base">What service/good do you provide?</Label>
          <Textarea 
            id="serviceDescription"
            name="serviceDescription"
            value={formData.serviceDescription}
            onChange={handleInputChange}
            placeholder="Describe your services or products..."
            className="min-h-[100px]"
            required
          />
        </div>
        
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
          onCapabilityChange={handleSwitchChange}
          onBookingInfoChange={(value) => setFormData(prev => ({ ...prev, bookingRequiredInfo: value }))}
          onBookingSystemChange={handleBookingSystemChange}
          onForwardingConditionsChange={(value) => setFormData(prev => ({ ...prev, forwardingConditions: value }))}
          onForwardingPhoneNumberChange={(value) => setFormData(prev => ({ ...prev, forwardingPhoneNumber: value }))}
        />
        
        <div className="space-y-2">
          <Label htmlFor="phoneNumber" className="text-base">What's your phone number?</Label>
          <Input 
            id="phoneNumber"
            name="phoneNumber"
            value={formData.phoneNumber}
            onChange={handleInputChange}
            placeholder="+1 (555) 123-4567"
            type="tel"
            className="w-full"
            required
          />
          <p className="text-xs text-slate-500">
            We'll use this to contact you about your AI configuration
          </p>
        </div>
        
        <Button 
          type="submit" 
          className="w-full py-6 text-lg bg-violet-600 hover:bg-violet-700"
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Configuring your AI...
            </>
          ) : (
            "Configure your AI"
          )}
        </Button>
      </form>
    </div>
  );
};

export default ConfigureAIForm;
