
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue 
} from "@/components/ui/select";

interface ConfigTabsProps {
  selectedTab: string;
  activeSystem: "standard" | "normal" | null;
  onTabChange: (value: string) => void;
  disabled?: boolean;
}

export function ConfigTabs({ selectedTab, activeSystem, onTabChange, disabled }: ConfigTabsProps) {
  return (
    <>
      {/* Mobile Select Dropdown */}
      <div className="md:hidden mb-6">
        <Select value={selectedTab} onValueChange={onTabChange} disabled={disabled}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Select configuration" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="normal" className={activeSystem === "normal" ? "font-semibold" : ""}>
              Voicemail System
            </SelectItem>
            <SelectItem value="standard" className={activeSystem === "standard" ? "font-semibold" : ""}>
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
              className={`${activeSystem === "normal" ? "bg-primary text-primary-foreground" : ""}`}
            >
              Voicemail System
            </TabsTrigger>
            <TabsTrigger 
              value="standard" 
              disabled={disabled}
              className={`${activeSystem === "standard" ? "bg-primary text-primary-foreground" : ""}`}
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
    </>
  );
}
