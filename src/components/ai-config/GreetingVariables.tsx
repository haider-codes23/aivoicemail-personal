
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
    <Card>
      <CardHeader>
        <CardTitle>Greeting & Variables</CardTitle>
        <CardDescription>Customize the AI's greeting and variables</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">Opening Greeting</label>
          <Input
            value={greeting}
            onChange={(e) => setGreeting(e.target.value)}
            placeholder="Enter greeting message"
          />
          <p className="text-sm text-slate-500">Use %VARIABLE_NAME% to include variables</p>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Company Name</label>
          <Input
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            placeholder="Enter company name"
          />
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium">Custom Variables</label>
            <Button variant="outline" size="sm" onClick={handleAddVariable}>
              <Plus className="h-4 w-4 mr-2" />
              Add Variable
            </Button>
          </div>
          
          <div className="space-y-3">
            {customVariables.map((variable, index) => (
              <div key={index} className="flex gap-2">
                <Input
                  value={variable.key}
                  onChange={(e) => handleVariableChange(index, "key", e.target.value)}
                  placeholder="Variable name"
                  className="flex-1"
                />
                <Input
                  value={variable.value}
                  onChange={(e) => handleVariableChange(index, "value", e.target.value)}
                  placeholder="Value"
                  className="flex-1"
                />
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleRemoveVariable(index)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        </div>

        <Button type="submit" className="w-full">
          Save Changes
        </Button>
      </CardContent>
    </Card>
  );
}
