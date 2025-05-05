
import React, { useState } from 'react';
import { Panel } from 'reactflow';
import { Button } from "@/components/ui/button";
import { Settings, Edit, Globe } from "lucide-react";
import { NodeData } from './utils/pathwayUtils';
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

interface NodeDetailPanelProps {
  selectedNode: NodeData | null;
  onClose: () => void;
  onEdit?: () => void;
  onGlobalChange?: (isGlobal: boolean) => void;
  onGlobalLabelChange?: (globalLabel: string) => void;
}

const NodeDetailPanel: React.FC<NodeDetailPanelProps> = ({ 
  selectedNode, 
  onClose, 
  onEdit, 
  onGlobalChange,
  onGlobalLabelChange 
}) => {
  if (!selectedNode) return null;

  const isGlobalConfig = selectedNode.type === 'Global Config' || selectedNode.data.isGlobalConfig;
  const isGlobal = selectedNode.data.isGlobal || false;
  
  // Debug
  console.log("Node detail panel for:", selectedNode);
  console.log("Is global config:", isGlobalConfig);
  console.log("Is global:", isGlobal);

  return (
    <Panel position="top-right" className="bg-white rounded-md shadow-md p-4 max-w-sm border border-gray-100">
      <div className="space-y-3">
        <div className="flex justify-between items-start">
          <h3 className="font-medium flex items-center">
            {isGlobalConfig && <Settings className="mr-2 h-4 w-4" />}
            {isGlobal && <Globe className="mr-2 h-4 w-4 text-green-500" />}
            {selectedNode.data.name || 'Node Details'}
          </h3>
          <div className="flex gap-2">
            {onEdit && (
              <Button 
                variant="ghost" 
                size="sm" 
                className="h-6 p-0 px-2 text-xs" 
                onClick={onEdit}
              >
                <Edit className="h-3 w-3 mr-1" />
                Edit
              </Button>
            )}
            <Button 
              variant="ghost" 
              size="sm" 
              className="h-6 w-6 p-0" 
              onClick={onClose}
            >
              <span className="sr-only">Close</span>
              ✕
            </Button>
          </div>
        </div>
        
        <div className="text-sm">
          <p className="text-slate-500 mb-1">Type: <span className="text-slate-700">{isGlobalConfig ? 'Global Config' : selectedNode.type}</span></p>
          
          {selectedNode.data.isStart && (
            <div className="bg-emerald-100 text-emerald-800 text-xs px-2 py-1 rounded inline-block mb-2">
              Start Node
            </div>
          )}
          
          {isGlobalConfig && (
            <div className="bg-amber-100 text-amber-800 text-xs px-2 py-1 rounded inline-block mb-2">
              Global Configuration
            </div>
          )}
          
          {isGlobal && (
            <div className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded inline-block mb-2">
              Global Node
            </div>
          )}
          
          {/* Global Node Settings */}
          {onGlobalChange && (
            <div className="mb-3 space-y-2 border-t border-gray-100 pt-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="is-global" className="text-xs">Global Node</Label>
                <Switch 
                  id="is-global" 
                  checked={isGlobal} 
                  onCheckedChange={onGlobalChange}
                />
              </div>
              
              {isGlobal && onGlobalLabelChange && (
                <div>
                  <Label htmlFor="global-label" className="text-xs">Global Label</Label>
                  <Input 
                    id="global-label"
                    value={selectedNode.data.globalLabel || ""}
                    onChange={(e) => onGlobalLabelChange(e.target.value)}
                    placeholder="Global label"
                    className="h-8 text-sm mt-1"
                  />
                </div>
              )}
            </div>
          )}
          
          {selectedNode.data.text && (
            <div className="mb-2">
              <p className="text-slate-500 mb-1">Text:</p>
              <p className="text-sm bg-slate-50 p-2 rounded border border-slate-100">{selectedNode.data.text}</p>
            </div>
          )}
          
          {selectedNode.data.prompt && (
            <div className="mb-2">
              <p className="text-slate-500 mb-1">Prompt:</p>
              <p className="text-sm bg-slate-50 p-2 rounded border border-slate-100 max-h-32 overflow-y-auto">
                {selectedNode.data.prompt}
              </p>
            </div>
          )}
          
          {/* Show globalPrompt from node.data for global config nodes */}
          {selectedNode.data.globalPrompt && (
            <div className="mb-2">
              <p className="text-slate-500 mb-1">Global Prompt:</p>
              <p className="text-sm bg-slate-50 p-2 rounded border border-slate-100 max-h-32 overflow-y-auto">
                {selectedNode.data.globalPrompt}
              </p>
            </div>
          )}
          
          {selectedNode.data.modelOptions && (
            <div className="mb-2">
              <p className="text-slate-500 mb-1">Model Options:</p>
              <div className="grid grid-cols-2 gap-1 text-xs bg-slate-50 p-2 rounded border border-slate-100">
                {Object.entries(selectedNode.data.modelOptions).map(([key, value]) => (
                  <div key={key}>
                    <span className="font-medium">{key}:</span> {String(value)}
                  </div>
                ))}
              </div>
            </div>
          )}
          
          {/* Display all other properties for global config */}
          {isGlobalConfig && Object.entries(selectedNode.data)
            .filter(([key]) => !['name', 'globalPrompt', 'isGlobalConfig', 'nodeType', 'label', 'tooltip', 'promptPreview'].includes(key))
            .map(([key, value]) => (
              <div key={key} className="mb-2">
                <p className="text-slate-500 mb-1">{key}:</p>
                <p className="text-sm bg-slate-50 p-2 rounded border border-slate-100">
                  {typeof value === 'object' ? JSON.stringify(value, null, 2) : String(value)}
                </p>
              </div>
            ))
          }
        </div>
      </div>
    </Panel>
  );
};

export default NodeDetailPanel;
