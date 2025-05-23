
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Plus, Minus } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";

interface KeyValuePair {
  key: string;
  value: string;
}

interface KeyValuePairInputProps {
  keyValuePairs: KeyValuePair[];
  onAdd: () => void;
  onRemove: (index: number) => void;
  onUpdate: (index: number, field: 'key' | 'value', value: string) => void;
  disabled?: boolean;
}

export function KeyValuePairInput({ 
  keyValuePairs, 
  onAdd, 
  onRemove, 
  onUpdate, 
  disabled 
}: KeyValuePairInputProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-gray-700">
          Label-Content pairs of information <span className="text-red-500">*</span> 
          <span className="block text-xs text-gray-500 mt-1">
            (Best for Facts e.g. "What are your business hours?: We are open Monday to Friday, 9 AM to 5 PM")
          </span>
          <span className="block text-xs text-blue-600 mt-1 font-medium">
            💡 The AI will draw from this information when answering caller questions
          </span>
        </label>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onAdd}
          className="ml-2"
          disabled={disabled}
        >
          <Plus className="h-4 w-4" />
          Add Pair
        </Button>
      </div>
      
      <div className="space-y-4">
        {keyValuePairs.map((pair, index) => (
          <div key={index} className="flex gap-4 items-start">
            <div className="flex-1">
              <Textarea
                placeholder="Question or Label (e.g., What are your business hours?)"
                value={pair.key}
                onChange={(e) => onUpdate(index, 'key', e.target.value)}
                className="min-h-[100px] text-base"
                disabled={disabled}
              />
            </div>
            <div className="flex-1">
              <Textarea
                placeholder="Answer or Content (e.g., We are open Monday to Friday, 9 AM to 5 PM)"
                value={pair.value}
                onChange={(e) => onUpdate(index, 'value', e.target.value)}
                className="min-h-[100px] text-base"
                disabled={disabled}
              />
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onRemove(index)}
              className="flex-shrink-0"
              disabled={disabled}
            >
              <Minus className="h-4 w-4" />
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}
