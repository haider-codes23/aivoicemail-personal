
import React from "react";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import BookingSystemOptions from "./BookingSystemOptions";
import KeyValuePairInput, { KeyValuePair } from "./KeyValuePairInput";
import { VoiceLanguageSettings } from "@/components/ai-config/VoiceLanguageSettings";

interface AICapability {
  canMakeBooking: boolean;
  canForwardCall: boolean;
  canGiveSupport: boolean;
  canSpeakDifferentLanguage: boolean;
  bookingRequiredInfo: string;
  forwardingConditions: string;
  forwardingPhoneNumber: string;
  voice: string;
  language: string;
}

interface AICapabilitiesFormProps {
  capabilities: AICapability;
  selectedBookingSystem: string;
  supportKeyValuePairs: KeyValuePair[];
  onCapabilityChange: (name: string, checked: boolean) => void;
  onBookingInfoChange: (value: string) => void;
  onBookingSystemChange: (value: string) => void;
  onForwardingConditionsChange: (value: string) => void;
  onForwardingPhoneNumberChange: (value: string) => void;
  onSupportKeyValuePairAdd: () => void;
  onSupportKeyValuePairRemove: (index: number) => void;
  onSupportKeyValuePairUpdate: (index: number, field: 'key' | 'value', value: string) => void;
  onVoiceChange?: (value: string) => void;
  onLanguageChange?: (value: string) => void;
}

const AICapabilitiesForm: React.FC<AICapabilitiesFormProps> = ({
  capabilities,
  selectedBookingSystem,
  supportKeyValuePairs,
  onCapabilityChange,
  onBookingInfoChange,
  onBookingSystemChange,
  onForwardingConditionsChange,
  onForwardingPhoneNumberChange,
  onSupportKeyValuePairAdd,
  onSupportKeyValuePairRemove,
  onSupportKeyValuePairUpdate,
  onVoiceChange,
  onLanguageChange,
}) => {
  return (
    <div className="space-y-4">
      <Label className="text-base font-medium">What should the AI be allowed to do?</Label>
      
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="font-medium">Make a booking</h4>
            <p className="text-sm text-slate-500">Allow the AI to schedule appointments</p>
          </div>
          <Switch 
            checked={capabilities.canMakeBooking}
            onCheckedChange={(checked) => onCapabilityChange("canMakeBooking", checked)}
          />
        </div>
        
        {capabilities.canMakeBooking && (
          <div className="ml-6 space-y-6 border-l-2 border-violet-100 pl-6">
            <div className="space-y-2">
              <Label htmlFor="bookingRequiredInfo" className="text-base">
                Information required to make the booking
              </Label>
              <Textarea 
                id="bookingRequiredInfo"
                name="bookingRequiredInfo"
                value={capabilities.bookingRequiredInfo}
                onChange={(e) => onBookingInfoChange(e.target.value)}
                placeholder="e.g. booking time, customer name, phone number"
                className="min-h-[80px]"
              />
              <p className="text-xs text-slate-500">
                Specify what information the AI should collect when making a booking
              </p>
            </div>
            
            <div className="space-y-3">
              <Label className="text-base">Booking management system</Label>
              <BookingSystemOptions 
                selectedBookingSystem={selectedBookingSystem}
                onBookingSystemChange={onBookingSystemChange}
              />
            </div>
          </div>
        )}
        
        <div className="flex items-center justify-between">
          <div>
            <h4 className="font-medium">Forward call to a human</h4>
            <p className="text-sm text-slate-500">Transfer to a human in specific circumstances</p>
          </div>
          <Switch 
            checked={capabilities.canForwardCall}
            onCheckedChange={(checked) => onCapabilityChange("canForwardCall", checked)}
          />
        </div>
        
        {capabilities.canForwardCall && (
          <div className="ml-6 space-y-6 border-l-2 border-violet-100 pl-6">
            <div className="space-y-2">
              <Label htmlFor="forwardingConditions" className="text-base">
                When should the AI Forward the call?
              </Label>
              <Textarea 
                id="forwardingConditions"
                name="forwardingConditions"
                value={capabilities.forwardingConditions}
                onChange={(e) => onForwardingConditionsChange(e.target.value)}
                placeholder="e.g. when asked to, when the AI doesn't know the answer to a question"
                className="min-h-[80px]"
              />
              <p className="text-xs text-slate-500">
                Specify the conditions when the AI should forward the call to a human
              </p>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="forwardingPhoneNumber" className="text-base">
                Phone Number to forward the calls to
              </Label>
              <Input 
                id="forwardingPhoneNumber"
                name="forwardingPhoneNumber"
                value={capabilities.forwardingPhoneNumber}
                onChange={(e) => onForwardingPhoneNumberChange(e.target.value)}
                placeholder="+1 (555) 123-4567"
                type="tel"
              />
              <p className="text-xs text-slate-500">
                Provide the phone number that will receive forwarded calls
              </p>
            </div>
          </div>
        )}
        
        <div className="flex items-center justify-between">
          <div>
            <h4 className="font-medium">Give customer support</h4>
            <p className="text-sm text-slate-500">Answer customer questions and provide assistance</p>
          </div>
          <Switch 
            checked={capabilities.canGiveSupport}
            onCheckedChange={(checked) => onCapabilityChange("canGiveSupport", checked)}
          />
        </div>
        
        {capabilities.canGiveSupport && (
          <div className="ml-6 space-y-6 border-l-2 border-violet-100 pl-6">
            <KeyValuePairInput
              keyValuePairs={supportKeyValuePairs}
              onAdd={onSupportKeyValuePairAdd}
              onRemove={onSupportKeyValuePairRemove}
              onUpdate={onSupportKeyValuePairUpdate}
            />
          </div>
        )}
        
        <div className="flex items-center justify-between">
          <div>
            <h4 className="font-medium">Speak a different language when asked to</h4>
            <p className="text-sm text-slate-500">AI will detect and respond in multiple languages</p>
          </div>
          <Switch 
            checked={capabilities.canSpeakDifferentLanguage}
            onCheckedChange={(checked) => onCapabilityChange("canSpeakDifferentLanguage", checked)}
          />
        </div>
        
        {capabilities.canSpeakDifferentLanguage && (
          <div className="ml-6 space-y-6 border-l-2 border-violet-100 pl-6">
            <VoiceLanguageSettings
              voice={capabilities.voice || "Sarah"}
              setVoice={(value) => onVoiceChange && onVoiceChange(value)}
              language={capabilities.language || "English"}
              setLanguage={(value) => onLanguageChange && onLanguageChange(value)}
            />
            <p className="text-xs text-slate-500">
              Select the default voice and language for your AI. It will still be able to detect and respond in other languages when needed.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AICapabilitiesForm;
