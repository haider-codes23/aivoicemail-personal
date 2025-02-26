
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
import { BookingSettingsForm } from "./BookingSettingsForm";
import { CustomerSupportForm } from "./CustomerSupportForm";

interface KeyValuePair {
  key: string;
  value: string;
}

interface UserSettings {
  cheslin_phone_number: string;
  is_paused: boolean;
  basic_capabilities_greeting: string;
  basic_capabilities_prompt: string;
  booking_service_description: string;
  booking_required_info: string;
  booking_opening_hours: string;
  booking_notification_phone: string;
  booking_notification_email: string;
  support_key_value_pairs: KeyValuePair[] | null;
  support_files_paths: string[] | null;
  simple_ai_prompt: string;
}

interface StandardAICardProps {
  isActive: boolean;
  userSettings: UserSettings | null;
  userId: string;
  onActivate: () => Promise<void>;
  onUpdateSettings: (options?: RefetchOptions | undefined) => Promise<QueryObserverResult<UserSettings, Error>>;
  disabled?: boolean;
}

export function StandardAICard({ isActive, userSettings, userId, onActivate, onUpdateSettings, disabled }: StandardAICardProps) {
  const [isUpdating, setIsUpdating] = useState(false);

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
            <AccordionItem value="booking">
              <AccordionTrigger className="hover:no-underline">
                <div className="flex items-center space-x-2">
                  <CheckCircle2 className="h-5 w-5 text-primary" />
                  <span>Booking Capabilities</span>
                </div>
              </AccordionTrigger>
              <AccordionContent>
                {userSettings && (
                  <BookingSettingsForm
                    serviceDescription={userSettings.booking_service_description || ""}
                    requiredInfo={userSettings.booking_required_info || ""}
                    openingHours={userSettings.booking_opening_hours || ""}
                    notificationPhone={userSettings.booking_notification_phone || ""}
                    notificationEmail={userSettings.booking_notification_email || ""}
                    userId={userId}
                    onUpdate={onUpdateSettings}
                    disabled={disabled}
                  />
                )}
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="support">
              <AccordionTrigger className="hover:no-underline">
                <div className="flex items-center space-x-2">
                  <CheckCircle2 className="h-5 w-5 text-primary" />
                  <span>Customer Support</span>
                </div>
              </AccordionTrigger>
              <AccordionContent>
                {userSettings && (
                  <CustomerSupportForm
                    keyValuePairs={userSettings.support_key_value_pairs || []}
                    filesPaths={userSettings.support_files_paths || []}
                    userId={userId}
                    onUpdate={onUpdateSettings}
                    disabled={disabled}
                  />
                )}
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>

        <Button
          onClick={handleActivation}
          disabled={isUpdating || disabled}
          variant={!isActive ? "default" : "secondary"}
          className="w-full"
        >
          {isUpdating ? "Updating..." : !isActive ? "Enable Standard AI Agent" : "Standard AI Agent Active"}
        </Button>
      </CardContent>
    </Card>
  );
}
