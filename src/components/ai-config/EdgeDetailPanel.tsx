
import React from 'react';
import { Edge } from 'reactflow';
import { X } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface EdgeDetailPanelProps {
  selectedEdge: Edge | null;
  onClose: () => void;
  onEdit: () => void;
  onLabelChange: (newLabel: string) => void;
}

const EdgeDetailPanel = ({ 
  selectedEdge, 
  onClose, 
  onEdit,
  onLabelChange 
}: EdgeDetailPanelProps) => {
  if (!selectedEdge) return null;

  return (
    <div className="absolute top-0 right-0 m-4 p-4 bg-white rounded-lg shadow-lg border border-gray-200 w-72 z-10">
      <div className="flex justify-between items-center mb-3">
        <h3 className="font-semibold text-sm">Edge Details</h3>
        <Button variant="ghost" size="sm" onClick={onClose} className="h-6 w-6 p-0">
          <X className="h-4 w-4" />
        </Button>
      </div>
      
      <div className="space-y-3 text-sm">
        <div>
          <p className="text-gray-500 mb-1">ID</p>
          <p className="truncate font-mono text-xs">{selectedEdge.id}</p>
        </div>
        
        <div>
          <p className="text-gray-500 mb-1">From</p>
          <p className="truncate font-mono text-xs">{selectedEdge.source}</p>
        </div>
        
        <div>
          <p className="text-gray-500 mb-1">To</p>
          <p className="truncate font-mono text-xs">{selectedEdge.target}</p>
        </div>
        
        <div>
          <p className="text-gray-500 mb-1">Label</p>
          <Input 
            value={selectedEdge.label ? String(selectedEdge.label) : ""}
            onChange={(e) => onLabelChange(e.target.value)}
            placeholder="Edge label"
            className="h-8 text-sm"
          />
        </div>
      </div>
    </div>
  );
};

export default EdgeDetailPanel;
