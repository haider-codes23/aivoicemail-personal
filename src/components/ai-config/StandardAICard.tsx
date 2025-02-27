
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
import { BookingSettingsForm } from "./BookingSettingsForm";
import { CustomerSupportForm } from "./CustomerSupportForm";
import { ConfigTabs } from "./ConfigTabs";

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
  pathway_id: string | null;
  basic_knowledgebase_id: string | null;
  knowledgebase_text: string | null;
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
  const [selectedTab, setSelectedTab] = useState<string>("standard");
  const [activeSystem, setActiveSystem] = useState<"standard" | "normal" | null>(isActive ? "standard" : null);

  const handleActivation = async () => {
    setIsUpdating(true);
    try {
      await onActivate();
      setActiveSystem("standard");
      toast.success("Standard AI Agent enabled");
    } catch (error) {
      console.error('Error activating Standard AI:', error);
      toast.error("Failed to activate Standard AI Agent");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleTabChange = (value: string) => {
    setSelectedTab(value);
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
          <ConfigTabs
            selectedTab={selectedTab}
            activeSystem={activeSystem}
            onTabChange={handleTabChange}
            disabled={disabled}
            userSettings={userSettings || undefined}
          />
          
          <Accordion type="single" collapsible className="w-full">
            <AccordionItem value="basic">
              <AccordionTrigger className="hover:no-underline">
                <div className="flex items-center space-x-2">
                  <CheckCircle2 
                    className={`h-5 w-5 ${
                      userSettings?.basic_capabilities_greeting && userSettings?.simple_ai_prompt
                        ? 'text-green-500' 
                        : 'text-primary'
                    }`} 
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
                  onUpdate={onUpdateSettings}
                  disabled={disabled}
                />
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="bookings">
              <AccordionTrigger className="hover:no-underline">
                <div className="flex items-center space-x-2">
                  <CheckCircle2 
                    className={`h-5 w-5 ${
                      userSettings?.booking_service_description && 
                      userSettings?.booking_required_info && 
                      userSettings?.booking_opening_hours
                        ? 'text-green-500' 
                        : 'text-primary'
                    }`} 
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
                  onUpdate={onUpdateSettings}
                  disabled={disabled}
                />
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="support">
              <AccordionTrigger className="hover:no-underline">
                <div className="flex items-center space-x-2">
                  <CheckCircle2 
                    className={`h-5 w-5 ${
                      userSettings?.support_key_value_pairs && userSettings.support_key_value_pairs.length > 0
                        ? 'text-green-500' 
                        : 'text-primary'
                    }`} 
                  />
                  <span>Give Customer Support</span>
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <CustomerSupportForm
                  keyValuePairs={userSettings?.support_key_value_pairs || null}
                  filesPaths={userSettings?.support_files_paths || null}
                  userId={userId}
                  onUpdate={onUpdateSettings}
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
