
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, X } from "lucide-react";

interface CustomVariable {
  key: string;
  value: string;
}

interface GreetingVariablesProps {
  greeting: string;
  setGreeting: (value: string) => void;
  companyName: string;
  setCompanyName: (value: string) => void;
  customVariables: CustomVariable[];
  setCustomVariables: (variables: CustomVariable[]) => void;
}

export function GreetingVariables({
  greeting,
  setGreeting,
  companyName,
  setCompanyName,
  customVariables,
  setCustomVariables,
}: GreetingVariablesProps) {
  const handleAddVariable = () => {
    setCustomVariables([...customVariables, { key: "", value: "" }]);
  };

  const handleRemoveVariable = (index: number) => {
    setCustomVariables(customVariables.filter((_, i) => i !== index));
  };

  const handleVariableChange = (index: number, field: "key" | "value", value: string) => {
    const updatedVariables = [...customVariables];
    updatedVariables[index][field] = value;
    setCustomVariables(updatedVariables);
  };

  return (
    <div className="space-y-3 md:space-y-4">
      <div className="space-y-2">
        <label className="text-xs md:text-sm font-medium">Opening Greeting</label>
        <Input
          value={greeting}
          onChange={(e) => setGreeting(e.target.value)}
          placeholder="Enter greeting message"
          className="text-xs md:text-sm"
        />
        <p className="text-[10px] md:text-xs text-slate-500">Use %VARIABLE_NAME% to include variables</p>
      </div>

      <div className="space-y-2">
        <label className="text-xs md:text-sm font-medium">Company Name</label>
        <Input
          value={companyName}
          onChange={(e) => setCompanyName(e.target.value)}
          placeholder="Enter company name"
          className="text-xs md:text-sm"
        />
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-xs md:text-sm font-medium">Custom Variables</label>
          <Button variant="outline" size="sm" onClick={handleAddVariable} className="text-[10px] md:text-xs h-7 md:h-9">
            <Plus className="h-3 w-3 md:h-4 md:w-4 mr-1" />
            Add Variable
          </Button>
        </div>
        
        <div className="space-y-2">
          {customVariables.map((variable, index) => (
            <div key={index} className="flex gap-1 md:gap-2">
              <Input
                value={variable.key}
                onChange={(e) => handleVariableChange(index, "key", e.target.value)}
                placeholder="Variable name"
                className="flex-1 text-xs md:text-sm h-7 md:h-9"
              />
              <Input
                value={variable.value}
                onChange={(e) => handleVariableChange(index, "value", e.target.value)}
                placeholder="Value"
                className="flex-1 text-xs md:text-sm h-7 md:h-9"
              />
              <Button
                variant="ghost"
                size="icon"
                onClick={() => handleRemoveVariable(index)}
                className="shrink-0 h-7 w-7 md:h-9 md:w-9"
              >
                <X className="h-3 w-3 md:h-4 md:w-4" />
              </Button>
            </div>
          ))}
        </div>
      </div>

      <Button type="submit" className="w-full text-xs md:text-sm h-8 md:h-10">
        Save Changes
      </Button>
    </div>
  );
}
