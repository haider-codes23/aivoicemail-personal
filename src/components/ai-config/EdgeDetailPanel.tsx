
import React from 'react';
import { Edge } from 'reactflow';
import { X, Edit, Trash2, ArrowRight } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";

interface EdgeDetailPanelProps {
  selectedEdge: Edge | null;
  onClose: () => void;
  onEdit: () => void;
  onDelete?: () => void;
  onLabelChange: (newLabel: string) => void;
}

const EdgeDetailPanel = ({ 
  selectedEdge, 
  onClose, 
  onEdit,
  onDelete,
  onLabelChange 
}: EdgeDetailPanelProps) => {
  if (!selectedEdge) return null;

  return (
    <div className="absolute top-0 right-0 m-4 bg-white rounded-lg shadow-md border border-gray-200 w-80 z-10 overflow-hidden">
      {/* Header */}
      <div className="bg-slate-50 px-4 py-3 border-b border-slate-200">
        <div className="flex justify-between items-center">
          <h3 className="font-semibold text-sm text-slate-800">Connection Details</h3>
          <Button variant="ghost" size="sm" onClick={onClose} className="h-6 w-6 p-0">
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>
      
      {/* Content */}
      <div className="p-4">
        <div className="space-y-4">
          {/* Basic Info */}
          <div>
            <h4 className="font-medium text-sm text-slate-700 mb-2">Connection Information</h4>
            <div className="space-y-3 bg-slate-50 p-3 rounded-md">
              <div className="flex items-center">
                <div className="flex-1">
                  <p className="text-xs font-medium text-slate-500">From</p>
                  <p className="text-xs font-mono mt-0.5 text-slate-600 truncate">{selectedEdge.source}</p>
                </div>
                <ArrowRight className="h-4 w-4 text-slate-400 mx-2" />
                <div className="flex-1">
                  <p className="text-xs font-medium text-slate-500">To</p>
                  <p className="text-xs font-mono mt-0.5 text-slate-600 truncate">{selectedEdge.target}</p>
                </div>
              </div>
              
              <div>
                <p className="text-xs font-medium text-slate-500">ID</p>
                <p className="text-xs font-mono mt-0.5 text-slate-600 bg-slate-100 p-1 rounded overflow-x-auto">{selectedEdge.id}</p>
              </div>
            </div>
          </div>
          
          <Separator />
          
          {/* Label */}
          <div>
            <h4 className="font-medium text-sm text-slate-700 mb-2">Label</h4>
            <div className="bg-slate-50 p-3 rounded-md">
              <p className="text-xs font-medium text-slate-500 mb-1">Display Text</p>
              <Input 
                value={selectedEdge.label ? String(selectedEdge.label) : ""}
                onChange={(e) => onLabelChange(e.target.value)}
                placeholder="Connection label"
                className="h-8 text-sm"
              />
              <p className="text-xs text-slate-500 mt-1.5">
                This text appears on the connection line
              </p>
            </div>
          </div>
        </div>
        
        {/* Action Buttons */}
        <div className="flex justify-end space-x-2 pt-4 mt-2 border-t border-slate-200">
          {onDelete && (
            <Button variant="destructive" size="sm" onClick={onDelete} className="text-xs h-8">
              <Trash2 className="mr-1 h-3.5 w-3.5" />
              Delete
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default EdgeDetailPanel;
