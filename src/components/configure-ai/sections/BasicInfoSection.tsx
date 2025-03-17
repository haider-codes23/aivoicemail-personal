
import React from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

interface BasicInfoSectionProps {
  businessName: string;
  serviceDescription: string;
  onInputChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
}

const BasicInfoSection: React.FC<BasicInfoSectionProps> = ({
  businessName,
  serviceDescription,
  onInputChange,
}) => {
  return (
    <>
      <div className="space-y-2">
        <Label htmlFor="businessName" className="text-base">Business Name</Label>
        <Input 
          id="businessName"
          name="businessName"
          value={businessName}
          onChange={onInputChange}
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
          value={serviceDescription}
          onChange={onInputChange}
          placeholder="Describe your services or products..."
          className="min-h-[100px]"
          required
        />
      </div>
    </>
  );
};

export default BasicInfoSection;
