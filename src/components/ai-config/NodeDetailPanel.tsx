
import React from 'react';
import { Panel } from 'reactflow';
import { Button } from "@/components/ui/button";
import { Settings, Edit } from "lucide-react";

interface NodeData {
  id: string;
  data: {
    name: string;
    text?: string;
    prompt?: string;
    globalPrompt?: string;
    isStart?: boolean;
    [key: string]: any;
  };
  type: string;
  position?: {
    x: number;
    y: number;
  };
}

interface NodeDetailPanelProps {
  selectedNode: NodeData | null;
  onClose: () => void;
  onEdit?: () => void;
}

const NodeDetailPanel: React.FC<NodeDetailPanelProps> = ({ selectedNode, onClose, onEdit }) => {
  if (!selectedNode) return null;

  const isGlobalConfig = selectedNode.type === 'Global Config' || selectedNode.data.isGlobalConfig;
  
  // Debug
  console.log("Node detail panel for:", selectedNode);
  console.log("Is global config:", isGlobalConfig);

  return (
    <Panel position="top-right" className="bg-white rounded-md shadow-md p-4 max-w-sm border border-gray-100">
      <div className="space-y-3">
        <div className="flex justify-between items-start">
          <h3 className="font-medium flex items-center">
            {isGlobalConfig && <Settings className="mr-2 h-4 w-4" />}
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
