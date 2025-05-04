
import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";

interface NodeData {
  id: string;
  type: string;
  data: {
    name: string;
    text?: string;
    prompt?: string;
    isStart?: boolean;
    globalPrompt?: string;
    [key: string]: any;
  };
  position?: {
    x: number;
    y: number;
  };
}

interface NodeEditorDialogProps {
  node: NodeData;
  onClose: () => void;
  onUpdate: (nodeId: string, data: any) => void;
}

const NodeEditorDialog: React.FC<NodeEditorDialogProps> = ({ node, onClose, onUpdate }) => {
  const [nodeData, setNodeData] = useState({
    name: node.data.name || '',
    text: node.data.text || '',
    prompt: node.data.prompt || '',
    globalPrompt: node.data.globalPrompt || '',
    nodeType: node.type || 'Default',
    isStart: node.data.isStart || false,
    isGlobalConfig: node.data.isGlobalConfig || node.type === 'Global Config' || false
  });

  useEffect(() => {
    // Update form when node changes
    setNodeData({
      name: node.data.name || '',
      text: node.data.text || '',
      prompt: node.data.prompt || '',
      globalPrompt: node.data.globalPrompt || '',
      nodeType: node.type || 'Default',
      isStart: node.data.isStart || false,
      isGlobalConfig: node.data.isGlobalConfig || node.type === 'Global Config' || false
    });
  }, [node]);

  const handleChange = (field: string, value: any) => {
    setNodeData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = () => {
    onUpdate(node.id, nodeData);
  };

  // Node type options for the dropdown
  const nodeTypeOptions = [
    'Default',
    'AI Response',
    'Collect Info',
    'Decision',
    'Vector DB Knowledge Base',
    'End Call',
    'Global Config'
  ];

  const isGlobalConfigNode = node.type === 'Global Config' || node.id === 'global-config-node';

  return (
    <Dialog open={true} onOpenChange={() => onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isGlobalConfigNode ? 'Edit Global Configuration' : 'Edit Node'}</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4 py-2">
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              value={nodeData.name}
              onChange={(e) => handleChange('name', e.target.value)}
            />
          </div>
          
          {!isGlobalConfigNode && (
            <>
              <div className="space-y-2">
                <Label htmlFor="nodeType">Node Type</Label>
                <Select
                  value={nodeData.nodeType}
                  onValueChange={(value) => {
                    handleChange('nodeType', value);
                    
                    // If changing to Global Config, set isGlobalConfig to true
                    if (value === 'Global Config') {
                      handleChange('isGlobalConfig', true);
                    } else {
                      handleChange('isGlobalConfig', false);
                    }
                  }}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    {nodeTypeOptions.map(type => (
                      <SelectItem key={type} value={type}>{type}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="flex items-center space-x-2">
                <Switch
                  id="isStart"
                  checked={nodeData.isStart}
                  onCheckedChange={(checked) => handleChange('isStart', checked)}
                />
                <Label htmlFor="isStart">Start Node</Label>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="text">Node Text</Label>
                <Textarea
                  id="text"
                  rows={3}
                  value={nodeData.text}
                  onChange={(e) => handleChange('text', e.target.value)}
                  placeholder="Text content for this node"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="prompt">AI Prompt</Label>
                <Textarea
                  id="prompt"
                  rows={4}
                  value={nodeData.prompt}
                  onChange={(e) => handleChange('prompt', e.target.value)}
                  placeholder="Prompt for the AI to use at this step"
                />
              </div>
            </>
          )}
          
          {(isGlobalConfigNode || nodeData.isGlobalConfig || nodeData.nodeType === 'Global Config') && (
            <div className="space-y-2">
              <Label htmlFor="globalPrompt">Global Prompt</Label>
              <Textarea
                id="globalPrompt"
                rows={6}
                value={nodeData.globalPrompt}
                onChange={(e) => handleChange('globalPrompt', e.target.value)}
                placeholder="Global prompt that applies to the entire pathway"
                className="text-sm"
              />
            </div>
          )}
        </div>
        
        <DialogFooter>
          <Button variant="outline" onClick={onClose} className="mr-2">Cancel</Button>
          <Button onClick={handleSubmit}>Save Changes</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default NodeEditorDialog;
