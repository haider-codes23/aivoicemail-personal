
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { CheckIcon, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import Navbar from "@/components/navbar/Navbar";

export default function ConfigureAI() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formSubmitted, setFormSubmitted] = useState(false);
  
  const [formData, setFormData] = useState({
    businessName: "",
    serviceDescription: "",
    canMakeBooking: false,
    canForwardCall: false,
    canGiveSupport: false,
    phoneNumber: ""
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSwitchChange = (name: string, checked: boolean) => {
    setFormData(prev => ({ ...prev, [name]: checked }));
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
          phone_number: formData.phoneNumber
        });
        
      if (error) {
        console.error("Error submitting configuration:", error);
        throw error;
      }
      
      setFormSubmitted(true);
      toast({
        title: "Configuration saved",
        description: "Your AI voicemail replacement has been configured.",
        variant: "default"
      });
      
      // Optional: redirect after a delay
      setTimeout(() => {
        navigate("/");
      }, 5000);
      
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
    <div className="min-h-screen bg-white">
      <Navbar />
      
      <div className="container mx-auto px-4 py-12">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-3xl mx-auto"
        >
          <h1 className="text-3xl font-bold text-center text-slate-900 mb-8">
            Configure and Test an AI Voicemail Replacement for your Business, for Free
          </h1>
          
          {formSubmitted ? (
            <div className="bg-green-50 border border-green-200 rounded-lg p-8 text-center">
              <div className="mx-auto w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mb-4">
                <CheckIcon className="w-6 h-6 text-green-600" />
              </div>
              <h2 className="text-xl font-semibold text-green-800 mb-2">Configuration Complete!</h2>
              <p className="text-green-700 mb-4">
                Your AI voicemail replacement has been configured successfully. Our team will review your information and contact you shortly.
              </p>
              <Button onClick={() => navigate("/")} variant="outline" className="mt-2">
                Return to Homepage
              </Button>
            </div>
          ) : (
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
                
                <div className="space-y-4">
                  <Label className="text-base font-medium">What should the AI be allowed to do?</Label>
                  
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium">Make a booking</h4>
                        <p className="text-sm text-slate-500">Allow the AI to schedule appointments</p>
                      </div>
                      <Switch 
                        checked={formData.canMakeBooking}
                        onCheckedChange={(checked) => handleSwitchChange("canMakeBooking", checked)}
                      />
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium">Forward call to a human</h4>
                        <p className="text-sm text-slate-500">Transfer to a human in specific circumstances</p>
                      </div>
                      <Switch 
                        checked={formData.canForwardCall}
                        onCheckedChange={(checked) => handleSwitchChange("canForwardCall", checked)}
                      />
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium">Give customer support</h4>
                        <p className="text-sm text-slate-500">Answer customer questions and provide assistance</p>
                      </div>
                      <Switch 
                        checked={formData.canGiveSupport}
                        onCheckedChange={(checked) => handleSwitchChange("canGiveSupport", checked)}
                      />
                    </div>
                  </div>
                </div>
                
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
          )}
        </motion.div>
      </div>
    </div>
  );
}
