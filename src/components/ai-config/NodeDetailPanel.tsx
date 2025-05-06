
import React from 'react';
import { X, Edit, Trash2 } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { NodeData } from './utils/pathwayUtils';

interface NodeDetailPanelProps {
  selectedNode: NodeData | null;
  onClose: () => void;
  onEdit: () => void;
  onDelete?: () => void;
  onGlobalChange: (isGlobal: boolean) => void;
  onGlobalLabelChange: (globalLabel: string) => void;
}

const NodeDetailPanel = ({ 
  selectedNode, 
  onClose, 
  onEdit,
  onDelete,
  onGlobalChange,
  onGlobalLabelChange
}: NodeDetailPanelProps) => {
  if (!selectedNode) return null;

  const isGlobal = selectedNode.data.isGlobal || false;
  const globalLabel = selectedNode.data.globalLabel || '';
  const isGlobalConfig = selectedNode.id === 'global-config-node';

  return (
    <div className="absolute top-0 right-0 m-4 p-4 bg-white rounded-lg shadow-lg border border-gray-200 w-72 z-10">
      <div className="flex justify-between items-center mb-3">
        <h3 className="font-semibold text-sm">Node Details</h3>
        <Button variant="ghost" size="sm" onClick={onClose} className="h-6 w-6 p-0">
          <X className="h-4 w-4" />
        </Button>
      </div>
      
      <div className="space-y-3 text-xs">
        <div>
          <p className="text-gray-500 mb-1">ID</p>
          <p className="truncate font-mono">{selectedNode.id}</p>
        </div>
        
        <div>
          <p className="text-gray-500 mb-1">Name</p>
          <p className="font-medium">{selectedNode.data.name}</p>
        </div>
        
        <div>
          <p className="text-gray-500 mb-1">Type</p>
          <p>{selectedNode.type}</p>
        </div>
        
        {selectedNode.data.text && (
          <div>
            <p className="text-gray-500 mb-1">Text</p>
            <p className="text-xs max-h-24 overflow-y-auto bg-gray-50 p-2 rounded border border-gray-100">
              {selectedNode.data.text}
            </p>
          </div>
        )}
        
        {selectedNode.data.prompt && (
          <div>
            <p className="text-gray-500 mb-1">Prompt</p>
            <p className="text-xs max-h-24 overflow-y-auto bg-gray-50 p-2 rounded border border-gray-100">
              {selectedNode.data.prompt}
            </p>
          </div>
        )}
        
        {!isGlobalConfig && (
          <div className="pt-2">
            <div className="flex items-center space-x-2 mb-2">
              <Switch 
                id="global-toggle"
                checked={isGlobal} 
                onCheckedChange={onGlobalChange}
              />
              <Label htmlFor="global-toggle">Global node</Label>
            </div>
            
            {isGlobal && (
              <div className="mt-2">
                <Label htmlFor="global-label" className="text-xs text-gray-500 mb-1">
                  Global Label
                </Label>
                <Input
                  id="global-label"
                  value={globalLabel}
                  onChange={(e) => onGlobalLabelChange(e.target.value)}
                  placeholder="Global label"
                  className="h-8 text-xs mt-1"
                />
                <p className="text-xs text-gray-400 mt-1">
                  Used to identify this node when referenced from other pathways
                </p>
              </div>
            )}
          </div>
        )}
        
        <div className="flex justify-end space-x-2 pt-2">
          <Button variant="outline" size="sm" onClick={onEdit} className="text-xs h-8">
            <Edit className="mr-1 h-3 w-3" />
            Edit
          </Button>
          
          {onDelete && !isGlobalConfig && (
            <Button variant="destructive" size="sm" onClick={onDelete} className="text-xs h-8">
              <Trash2 className="mr-1 h-3 w-3" />
              Delete
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default NodeDetailPanel;
