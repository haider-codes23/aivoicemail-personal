
import React from 'react';
import { Panel } from 'reactflow';
import { Button } from "@/components/ui/button";

interface NodeData {
  id: string;
  data: {
    name: string;
    text?: string;
    prompt?: string;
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
}

const NodeDetailPanel: React.FC<NodeDetailPanelProps> = ({ selectedNode, onClose }) => {
  if (!selectedNode) return null;

  return (
    <Panel position="top-right" className="bg-white rounded-md shadow-md p-4 max-w-sm border border-gray-100">
      <div className="space-y-3">
        <div className="flex justify-between items-start">
          <h3 className="font-medium">{selectedNode.data.name || 'Node Details'}</h3>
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
        
        <div className="text-sm">
          <p className="text-slate-500 mb-1">Type: <span className="text-slate-700">{selectedNode.type}</span></p>
          
          {selectedNode.data.isStart && (
            <div className="bg-emerald-100 text-emerald-800 text-xs px-2 py-1 rounded inline-block mb-2">
              Start Node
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
        </div>
      </div>
    </Panel>
  );
};

export default NodeDetailPanel;
