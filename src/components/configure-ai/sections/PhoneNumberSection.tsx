
import React from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

interface PhoneNumberSectionProps {
  phoneNumber: string;
  onInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

const PhoneNumberSection: React.FC<PhoneNumberSectionProps> = ({
  phoneNumber,
  onInputChange,
}) => {
  return (
    <div className="space-y-2">
      <Label htmlFor="phoneNumber" className="text-base">What's your phone number?</Label>
      <Input 
        id="phoneNumber"
        name="phoneNumber"
        value={phoneNumber}
        onChange={onInputChange}
        placeholder="+1 (555) 123-4567"
        type="tel"
        className="w-full"
        required
      />
      <p className="text-xs text-slate-500">
        We'll use this to contact you about your AI configuration
      </p>
    </div>
  );
};

export default PhoneNumberSection;
