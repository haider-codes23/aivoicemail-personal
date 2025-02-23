
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface ConfigTabsProps {
  selectedTab: string;
  activeSystem: "standard" | "normal" | null;
  onTabChange: (value: string) => void;
  disabled?: boolean;
}

export function ConfigTabs({ selectedTab, activeSystem, onTabChange, disabled }: ConfigTabsProps) {
  return (
    <Tabs value={selectedTab} className="mb-6" onValueChange={onTabChange}>
      <TabsList className="grid grid-cols-3">
        <TabsTrigger 
          value="normal" 
          disabled={disabled}
          className={`${activeSystem === "normal" ? "font-semibold" : ""}`}
        >
          Voicemail System
        </TabsTrigger>
        <TabsTrigger 
          value="standard" 
          disabled={disabled}
          className={`${activeSystem === "standard" ? "font-semibold" : ""}`}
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
  );
}
