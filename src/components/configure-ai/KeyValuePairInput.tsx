
import React from "react";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Minus } from "lucide-react";

export interface KeyValuePair {
  key: string;
  value: string;
}

interface KeyValuePairInputProps {
  keyValuePairs: KeyValuePair[];
  onAdd: () => void;
  onRemove: (index: number) => void;
  onUpdate: (index: number, field: 'key' | 'value', value: string) => void;
}

const KeyValuePairInput: React.FC<KeyValuePairInputProps> = ({
  keyValuePairs,
  onAdd,
  onRemove,
  onUpdate
}) => {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Label className="text-base">Customer Support Information</Label>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onAdd}
          className="ml-2"
        >
          <Plus className="h-4 w-4 mr-1" />
          Add Item
        </Button>
      </div>
      
      {keyValuePairs.map((pair, index) => (
        <div key={index} className="flex gap-4 items-start">
          <div className="flex-1">
            <Textarea
              placeholder="Question (e.g., What are your business hours?)"
              value={pair.key}
              onChange={(e) => onUpdate(index, 'key', e.target.value)}
              className="min-h-[80px]"
            />
          </div>
          <div className="flex-1">
            <Textarea
              placeholder="Answer (e.g., We are open Monday to Friday, 9 AM to 5 PM)"
              value={pair.value}
              onChange={(e) => onUpdate(index, 'value', e.target.value)}
              className="min-h-[80px]"
            />
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onRemove(index)}
            className="flex-shrink-0"
          >
            <Minus className="h-4 w-4" />
          </Button>
        </div>
      ))}
      
      <p className="text-xs text-slate-500">
        Add common questions and answers that your AI can provide to customers.
      </p>
    </div>
  );
};

export default KeyValuePairInput;
