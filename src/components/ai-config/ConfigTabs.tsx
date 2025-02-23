
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface ConfigTabsProps {
  selectedTab: string;
  activeSystem: "standard" | "normal" | null;
  onTabChange: (value: string) => void;
}

export function ConfigTabs({ selectedTab, activeSystem, onTabChange }: ConfigTabsProps) {
  return (
    <>
      <div className="md:hidden mb-4">
        <Select value={selectedTab} onValueChange={onTabChange}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Select configuration type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="normal">Normal Voicemail System</SelectItem>
            <SelectItem value="standard">Standard AI Agent</SelectItem>
            <SelectItem value="advanced">Advanced AI Agent</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Tabs value={selectedTab} onValueChange={onTabChange} className="w-full hidden md:block">
        <TabsList className="grid w-full grid-cols-3 gap-0 mb-4">
          <TabsTrigger 
            value="normal" 
            className={`text-sm whitespace-nowrap px-3 ${activeSystem === "normal" ? "!bg-primary !text-white" : ""}`}
          >
            Normal Voicemail System
          </TabsTrigger>
          <TabsTrigger 
            value="standard" 
            className={`text-sm whitespace-nowrap px-3 ${activeSystem === "standard" ? "!bg-primary !text-white" : ""}`}
          >
            Standard AI Agent
          </TabsTrigger>
          <TabsTrigger value="advanced" className="text-sm whitespace-nowrap px-3">
            Advanced AI Agent
          </TabsTrigger>
        </TabsList>
      </Tabs>
    </>
  );
}
