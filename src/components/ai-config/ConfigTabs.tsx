
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue 
} from "@/components/ui/select";
import { CheckCircle2 } from "lucide-react";

interface ConfigTabsProps {
  selectedTab: string;
  activeSystem: "standard" | "normal" | null;
  onTabChange: (value: string) => void;
  disabled?: boolean;
  userSettings?: {
    // Basic capabilities fields
    basic_capabilities_greeting?: string;
    basic_capabilities_prompt?: string;
    simple_ai_prompt?: string;
    
    // Booking fields
    booking_service_description?: string;
    booking_required_info?: string;
    booking_opening_hours?: string;
    
    // Customer support fields
    support_key_value_pairs?: Array<{ key: string; value: string }> | null;
  };
}

export function ConfigTabs({ 
  selectedTab, 
  activeSystem, 
  onTabChange, 
  disabled,
  userSettings 
}: ConfigTabsProps) {
  // Helper function to determine if a tab should be highlighted
  const isHighlighted = (tabValue: string) => {
    return activeSystem === tabValue;
  };

  // Check if basic capabilities data exists
  const hasBasicCapabilitiesData = userSettings?.basic_capabilities_greeting && 
    userSettings?.simple_ai_prompt;

  // Check if booking data exists
  const hasBookingData = userSettings?.booking_service_description && 
    userSettings?.booking_required_info && 
    userSettings?.booking_opening_hours;

  // Check if customer support data exists
  const hasCustomerSupportData = userSettings?.support_key_value_pairs && 
    userSettings.support_key_value_pairs.length > 0;

  return (
    <>
      {/* Mobile Select Dropdown */}
      <div className="md:hidden mb-6">
        <Select value={selectedTab} onValueChange={onTabChange} disabled={disabled}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Select configuration" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="normal" className={isHighlighted("normal") ? "font-semibold" : ""}>
              Voicemail System
            </SelectItem>
            <SelectItem value="standard" className={isHighlighted("standard") ? "font-semibold" : ""}>
              Standard AI
            </SelectItem>
            <SelectItem value="advanced" className="text-slate-400">
              Advanced AI
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Desktop Tabs */}
      <div className="hidden md:block mb-6">
        <Tabs value={selectedTab} onValueChange={onTabChange}>
          <TabsList className="grid grid-cols-3">
            <TabsTrigger 
              value="normal" 
              disabled={disabled}
              className={`${isHighlighted("normal") ? "pulse-underline" : ""}`}
            >
              Voicemail System
            </TabsTrigger>
            <TabsTrigger 
              value="standard" 
              disabled={disabled}
              className={`${isHighlighted("standard") ? "pulse-underline" : ""}`}
            >
              Standard AI
            </TabsTrigger>
            <TabsTrigger 
              value="advanced" 
              disabled={disabled}
              className="text-slate-400"
            >
              Advanced AI
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* Icons for data status */}
      {selectedTab === "standard" && (
        <div className="space-y-2 mb-6">
          <div className="flex items-center space-x-2">
            <CheckCircle2 
              className={`h-5 w-5 ${hasBasicCapabilitiesData ? 'text-green-500' : 'text-gray-300'}`} 
            />
            <span className="text-sm">Basic Capabilities</span>
          </div>
          <div className="flex items-center space-x-2">
            <CheckCircle2 
              className={`h-5 w-5 ${hasBookingData ? 'text-green-500' : 'text-gray-300'}`} 
            />
            <span className="text-sm">Receive Bookings</span>
          </div>
          <div className="flex items-center space-x-2">
            <CheckCircle2 
              className={`h-5 w-5 ${hasCustomerSupportData ? 'text-green-500' : 'text-gray-300'}`} 
            />
            <span className="text-sm">Give Customer Support</span>
          </div>
        </div>
      )}
    </>
  );
}
