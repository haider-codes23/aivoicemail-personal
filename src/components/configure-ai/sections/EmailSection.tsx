
import React from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

interface EmailSectionProps {
  email: string;
  onInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

const EmailSection: React.FC<EmailSectionProps> = ({
  email,
  onInputChange,
}) => {
  return (
    <div className="space-y-2">
      <Label htmlFor="email" className="text-base">Your Email Address</Label>
      <Input 
        id="email"
        name="email"
        value={email}
        onChange={onInputChange}
        placeholder="you@example.com"
        type="email"
        className="w-full"
        required
      />
      <p className="text-xs text-slate-500">
        We'll use this to send you notifications about your AI configuration
      </p>
    </div>
  );
};

export default EmailSection;
