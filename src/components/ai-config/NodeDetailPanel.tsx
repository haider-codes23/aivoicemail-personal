
import React from 'react';
import { X, Edit, Trash2, Globe } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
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
  const isStart = selectedNode.data.isStart || false;
  const nodeType = selectedNode.type || selectedNode.data.nodeType;

  return (
    <div className="absolute top-0 right-0 m-4 bg-white rounded-lg shadow-md border border-gray-200 w-80 z-10 overflow-hidden">
      {/* Header */}
      <div className="bg-slate-50 px-4 py-3 border-b border-slate-200">
        <div className="flex justify-between items-center">
          <h3 className="font-semibold text-sm text-slate-800">Node Details</h3>
          <Button variant="ghost" size="sm" onClick={onClose} className="h-6 w-6 p-0">
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>
      
      {/* Content */}
      <div className="p-4">
        <ScrollArea className="h-[calc(100vh-300px)] max-h-[500px] pr-4">
          <div className="space-y-4">
            {/* Basic Info */}
            <div>
              <h4 className="font-medium text-sm text-slate-700 mb-2">Basic Information</h4>
              <div className="space-y-3 bg-slate-50 p-3 rounded-md">
                <div>
                  <p className="text-xs font-medium text-slate-500">Name</p>
                  <p className="text-sm font-medium mt-0.5 text-slate-900">{selectedNode.data.name}</p>
                </div>
                
                <div>
                  <p className="text-xs font-medium text-slate-500">Type</p>
                  <div className="flex items-center mt-0.5">
                    <Badge variant={isStart ? "default" : isGlobalConfig ? "outline" : "secondary"} 
                      className={`
                        ${isStart ? 'bg-blue-100 hover:bg-blue-200 text-blue-800' : ''}
                        ${isGlobalConfig ? 'bg-amber-100 hover:bg-amber-200 text-amber-800 border-amber-300' : ''}
                        ${!isStart && !isGlobalConfig ? 'bg-slate-100 text-slate-800' : ''}
                      `}>
                      {nodeType}
                    </Badge>
                    {isGlobal && <Badge className="ml-2 bg-green-100 hover:bg-green-200 text-green-800 border border-green-300">Global</Badge>}
                  </div>
                </div>
                
                <div>
                  <p className="text-xs font-medium text-slate-500">ID</p>
                  <p className="text-xs font-mono mt-0.5 text-slate-600 bg-slate-100 p-1 rounded overflow-x-auto">{selectedNode.id}</p>
                </div>
              </div>
            </div>
            
            <Separator />
            
            {/* Content */}
            <div>
              <h4 className="font-medium text-sm text-slate-700 mb-2">Content</h4>
              <div className="space-y-3">
                {selectedNode.data.text && (
                  <div className="bg-slate-50 p-3 rounded-md">
                    <p className="text-xs font-medium text-slate-500 mb-1">Text</p>
                    <ScrollArea className="h-24">
                      <div className="text-sm text-slate-700 whitespace-pre-wrap">
                        {selectedNode.data.text}
                      </div>
                    </ScrollArea>
                  </div>
                )}
                
                {selectedNode.data.prompt && (
                  <div className="bg-slate-50 p-3 rounded-md">
                    <p className="text-xs font-medium text-slate-500 mb-1">Prompt</p>
                    <ScrollArea className="h-32">
                      <div className="text-sm text-slate-700 whitespace-pre-wrap font-mono">
                        {selectedNode.data.prompt}
                      </div>
                    </ScrollArea>
                  </div>
                )}
              </div>
            </div>
            
            {/* Global Settings Section */}
            {!isGlobalConfig && (
              <>
                <Separator />
                
                <div>
                  <h4 className="font-medium text-sm text-slate-700 mb-2">Global Settings</h4>
                  <div className="bg-slate-50 p-3 rounded-md space-y-3">
                    <div className="flex items-center space-x-2">
                      <Switch 
                        id="global-toggle"
                        checked={isGlobal} 
                        onCheckedChange={onGlobalChange}
                      />
                      <Label htmlFor="global-toggle" className="text-sm text-slate-700 flex items-center">
                        <Globe className="h-3.5 w-3.5 mr-1.5 text-slate-500" />
                        Make this node global
                      </Label>
                    </div>
                    
                    {isGlobal && (
                      <div className="pt-2">
                        <Label htmlFor="global-label" className="text-xs text-slate-600 mb-1">
                          Global Label
                        </Label>
                        <Input
                          id="global-label"
                          value={globalLabel}
                          onChange={(e) => onGlobalLabelChange(e.target.value)}
                          placeholder="Enter label for referencing"
                          className="h-8 text-sm mt-1"
                        />
                        <p className="text-xs text-slate-500 mt-1.5">
                          This label identifies this node when used in other pathways
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
        </ScrollArea>
        
        {/* Action Buttons */}
        <div className="flex justify-end space-x-2 pt-4 mt-2 border-t border-slate-200">
          <Button variant="outline" size="sm" onClick={onEdit} className="text-xs h-8">
            <Edit className="mr-1 h-3.5 w-3.5" />
            Edit
          </Button>
          
          {onDelete && !isGlobalConfig && (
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

export default NodeDetailPanel;
