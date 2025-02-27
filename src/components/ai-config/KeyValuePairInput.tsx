
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Plus, Minus } from "lucide-react";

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
          Label-Content pairs of information (Best for Facts e.g. email address of business: example@gmail.com)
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
      
      <div className="space-y-3">
        {keyValuePairs.map((pair, index) => (
          <div key={index} className="flex gap-2 items-start">
            <Input
              placeholder="Label"
              value={pair.key}
              onChange={(e) => onUpdate(index, 'key', e.target.value)}
              className="flex-1"
              disabled={disabled}
            />
            <Input
              placeholder="Content"
              value={pair.value}
              onChange={(e) => onUpdate(index, 'value', e.target.value)}
              className="flex-1"
              disabled={disabled}
            />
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
