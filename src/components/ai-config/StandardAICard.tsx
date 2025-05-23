
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { QueryObserverResult, RefetchOptions } from "@tanstack/react-query";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { BasicCapabilitiesForm } from "./BasicCapabilitiesForm";
import { BookingSettingsForm } from "./booking-form/BookingSettingsForm";
import { CustomerSupportForm } from "./CustomerSupportForm";
import { UserSettings } from "@/types/ai-config";

interface StandardAICardProps {
  isActive: boolean;
  userSettings: UserSettings | null;
  userId: string;
  onActivate: () => Promise<void>;
  onUpdateSettings?: (options?: RefetchOptions | undefined) => Promise<QueryObserverResult<UserSettings, Error>>;
  disabled?: boolean;
  isAdvancedAI?: boolean;
  hasPhoneNumber?: boolean;
  refetchSettings?: (options?: RefetchOptions | undefined) => Promise<QueryObserverResult<UserSettings, Error>>;
}

export function StandardAICard({ 
  isActive, 
  userSettings, 
  userId, 
  onActivate, 
  onUpdateSettings, 
  disabled,
  isAdvancedAI,
  refetchSettings
}: StandardAICardProps) {
  const [isUpdating, setIsUpdating] = useState(false);
  
  // Use refetchSettings if provided, otherwise fall back to onUpdateSettings
  const handleRefetch = async (options?: RefetchOptions | undefined) => {
    if (refetchSettings) {
      return await refetchSettings(options);
    }
    if (onUpdateSettings) {
      return await onUpdateSettings(options);
    }
    throw new Error("Neither refetchSettings nor onUpdateSettings is provided");
  };

  // Check if each section has been updated
  const hasBasicCapabilitiesData = !!(
    userSettings?.basic_capabilities_greeting && 
    userSettings?.simple_ai_prompt
  );
  
  const hasBookingData = !!(
    userSettings?.booking_service_description && 
    userSettings?.booking_required_info && 
    userSettings?.booking_opening_hours
  );
  
  const hasCustomerSupportData = !!(
    userSettings?.support_key_value_pairs && 
    userSettings.support_key_value_pairs.length > 0
  );

  const handleActivation = async () => {
    setIsUpdating(true);
    try {
      await onActivate();
      toast.success("Standard AI Agent enabled");
    } catch (error) {
      console.error('Error activating Standard AI:', error);
      toast.error("Failed to activate Standard AI Agent");
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <Card>
      <CardHeader className="p-4 md:p-6">
        <CardTitle className="text-lg md:text-xl">Standard AI Agent</CardTitle>
        <CardDescription className="text-xs md:text-sm">
          Configure your standard AI agent settings
        </CardDescription>
      </CardHeader>
      <CardContent className="p-4 md:p-6 pt-0 space-y-6">
        <div className="mb-6">
          <Accordion type="single" collapsible className="w-full">
            <AccordionItem value="basic">
              <AccordionTrigger className="hover:no-underline">
                <div className="flex items-center space-x-2">
                  <CheckCircle2 
                    className={`h-5 w-5 ${hasBasicCapabilitiesData ? 'text-green-500' : 'text-primary'}`} 
                  />
                  <span>Basic Capabilities</span>
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <BasicCapabilitiesForm
                  greeting={userSettings?.basic_capabilities_greeting || ""}
                  prompt={userSettings?.basic_capabilities_prompt || ""}
                  simplePrompt={userSettings?.simple_ai_prompt || ""}
                  userId={userId}
                  onUpdate={handleRefetch}
                  disabled={disabled}
                />
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="bookings">
              <AccordionTrigger className="hover:no-underline">
                <div className="flex items-center space-x-2">
                  <CheckCircle2 
                    className={`h-5 w-5 ${hasBookingData ? 'text-green-500' : 'text-primary'}`} 
                  />
                  <span>Receive Bookings</span>
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <BookingSettingsForm
                  serviceDescription={userSettings?.booking_service_description || ""}
                  requiredInfo={userSettings?.booking_required_info || ""}
                  openingHours={userSettings?.booking_opening_hours || ""}
                  userId={userId}
                  onUpdate={handleRefetch}
                  disabled={disabled}
                />
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="support">
              <AccordionTrigger className="hover:no-underline">
                <div className="flex items-center space-x-2">
                  <CheckCircle2 
                    className={`h-5 w-5 ${hasCustomerSupportData ? 'text-green-500' : 'text-primary'}`} 
                  />
                  <span>Give Customer Support</span>
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <CustomerSupportForm
                  keyValuePairs={userSettings?.support_key_value_pairs || null}
                  filesPaths={userSettings?.support_files_paths || null}
                  userId={userId}
                  onUpdate={handleRefetch}
                  disabled={disabled}
                />
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
        <Button 
          onClick={handleActivation}
          disabled={isUpdating || disabled}
          variant={isActive ? "secondary" : "default"}
          className={`w-full transition-all duration-200 ${
            isActive
              ? "translate-x-2" 
              : ""
          }`}
        >
          {isActive ? "Standard AI Agent Active" : "Switch to Standard AI Agent"}
        </Button>
        {isUpdating && (
          <p className="text-sm text-slate-500 mt-2 pl-1">Updating status...</p>
        )}
      </CardContent>
    </Card>
  );
}
