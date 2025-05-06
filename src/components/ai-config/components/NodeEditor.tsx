
import React, { useEffect } from 'react';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Globe, Play, AlertCircle, Save } from "lucide-react";
import { NodeFormData } from '../hooks/types';

interface NodeEditorProps {
  showNodeEditor: boolean;
  setShowNodeEditor: (show: boolean) => void;
  nodeFormData: NodeFormData;
  setNodeFormData: React.Dispatch<React.SetStateAction<NodeFormData>>;
  isEditing: boolean;
  handleSaveNodeChanges: () => void;
}

const NodeEditor: React.FC<NodeEditorProps> = ({
  showNodeEditor,
  setShowNodeEditor,
  nodeFormData,
  setNodeFormData,
  isEditing,
  handleSaveNodeChanges
}) => {
  const isStart = nodeFormData.type === 'Start';
  const isEndCall = nodeFormData.type === 'End Call';
  const isGlobal = nodeFormData.isGlobal || false;

  // Form validation state
  const [errors, setErrors] = React.useState<{
    name?: string;
    globalLabel?: string;
  }>({});
  
  // Validate form on submit
  const validateForm = (): boolean => {
    const newErrors: {
      name?: string;
      globalLabel?: string;
    } = {};
    
    // Name is required
    if (!nodeFormData.name || nodeFormData.name.trim() === '') {
      newErrors.name = 'Node name is required';
    }
    
    // Global label is required if isGlobal is true
    if (isGlobal && (!nodeFormData.globalLabel || nodeFormData.globalLabel.trim() === '')) {
      newErrors.globalLabel = 'Global label is required for global nodes';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  
  const handleSubmit = () => {
    if (validateForm()) {
      handleSaveNodeChanges();
    }
  };
  
  const updateFormData = (field: keyof NodeFormData, value: any) => {
    setNodeFormData(prev => ({...prev, [field]: value}));
    
    // Clear error for the field that was just updated
    if (errors[field as keyof typeof errors]) {
      setErrors(prev => ({...prev, [field]: undefined}));
    }
  };

  // Reset errors when dialog opens or closes
  useEffect(() => {
    setErrors({});
  }, [showNodeEditor]);

  return (
    <Dialog open={showNodeEditor} onOpenChange={setShowNodeEditor}>
      <DialogContent className="sm:max-w-[650px] max-h-[85vh] flex flex-col overflow-hidden">
        <DialogHeader className="flex-shrink-0">
          <DialogTitle className="flex items-center">
            {isEditing ? "Edit Node" : "Add New Node"}
            {isStart && (
              <Badge className="ml-2 bg-blue-100 hover:bg-blue-200 text-blue-800 border border-blue-300">
                <Play className="mr-1 h-3 w-3" />
                Start
              </Badge>
            )}
            {isEndCall && (
              <Badge className="ml-2 bg-amber-100 hover:bg-amber-200 text-amber-800 border border-amber-300">
                End Call
              </Badge>
            )}
            {isGlobal && (
              <Badge className="ml-2 bg-green-100 hover:bg-green-200 text-green-800 border border-green-300">
                <Globe className="mr-1 h-3 w-3" />
                Global
              </Badge>
            )}
          </DialogTitle>
          <DialogDescription>
            Configure this node's properties and behavior in the pathway
          </DialogDescription>
        </DialogHeader>
        
        <ScrollArea className="flex-1 overflow-auto">
          <div className="space-y-6 p-4">
            {/* Basic Information Section */}
            <div>
              <h3 className="text-sm font-medium text-slate-700 mb-2">Basic Information</h3>
              <div className="space-y-4 bg-slate-50 p-4 rounded-md">
                <div>
                  <Label htmlFor="name" className="text-slate-600">
                    Name
                  </Label>
                  <div className="mt-1">
                    <Input
                      id="name"
                      value={nodeFormData.name}
                      onChange={(e) => updateFormData('name', e.target.value)}
                      placeholder="Node name"
                      className={errors.name ? "border-red-500" : ""}
                    />
                    {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
                    <p className="text-xs text-slate-500 mt-1">The name displayed on this node in the pathway</p>
                  </div>
                </div>
                
                <div>
                  <Label htmlFor="type" className="text-slate-600">
                    Type
                  </Label>
                  <div className="mt-1">
                    <select
                      id="type"
                      value={nodeFormData.type}
                      onChange={(e) => updateFormData('type', e.target.value)}
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                      disabled={isStart || isEditing}
                    >
                      <option value="Default">Default</option>
                      <option value="Vector DB Knowledge Base">Knowledge Base</option>
                      <option value="End Call">End Call</option>
                      {!isEditing && <option value="Start">Start</option>}
                    </select>
                    <p className="text-xs text-slate-500 mt-1">The type determines the node's behavior in the pathway</p>
                  </div>
                </div>
              </div>
            </div>
            
            <Separator />
            
            {/* Global Node Settings */}
            {!isStart && (
              <div>
                <h3 className="text-sm font-medium text-slate-700 mb-2">Global Node Settings</h3>
                <div className="space-y-4 bg-slate-50 p-4 rounded-md">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <div className="text-sm font-medium flex items-center text-slate-700">
                        <Globe className="h-4 w-4 mr-1.5 text-slate-500" />
                        Global Node
                      </div>
                      <p className="text-xs text-slate-500">
                        Make this node available across multiple pathways
                      </p>
                    </div>
                    <Switch
                      checked={isGlobal}
                      onCheckedChange={(checked) => updateFormData('isGlobal', checked)}
                    />
                  </div>
                  
                  {isGlobal && (
                    <div className="pt-2 mt-2 border-t border-slate-200">
                      <Label htmlFor="globalLabel" className="text-slate-600">
                        Reference Label
                      </Label>
                      <div className="mt-1">
                        <Input
                          id="globalLabel"
                          value={nodeFormData.globalLabel || ''}
                          onChange={(e) => updateFormData('globalLabel', e.target.value)}
                          placeholder="Global reference label"
                          className={errors.globalLabel ? "border-red-500" : ""}
                        />
                        {errors.globalLabel && <p className="text-xs text-red-500 mt-1">{errors.globalLabel}</p>}
                        <p className="text-xs text-slate-500 mt-1">Label used to identify this node when referenced in other pathways</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
            
            <Separator />
            
            {/* Content Settings */}
            <div>
              <h3 className="text-sm font-medium text-slate-700 mb-2">Content</h3>
              <div className="space-y-4 bg-slate-50 p-4 rounded-md">
                <div>
                  <Label htmlFor="text" className="text-slate-600">
                    Text {isStart ? "(Spoken to caller)" : ""}
                  </Label>
                  <div className="mt-1">
                    <Textarea
                      id="text"
                      value={nodeFormData.text || ""}
                      onChange={(e) => updateFormData('text', e.target.value)}
                      placeholder={isStart ? "Text spoken to the caller at the start of the call" : "Node text content"}
                      rows={4}
                      className="resize-y"
                    />
                    <p className="text-xs text-slate-500 mt-1">
                      {isStart 
                        ? "This text will be spoken to the caller when the call begins" 
                        : "Text content associated with this node"}
                    </p>
                  </div>
                </div>
                
                {!isStart && !isEndCall && (
                  <div className="pt-2">
                    <Label htmlFor="prompt" className="text-slate-600">
                      AI Prompt
                    </Label>
                    <div className="mt-1">
                      <Textarea
                        id="prompt"
                        value={nodeFormData.prompt || ""}
                        onChange={(e) => updateFormData('prompt', e.target.value)}
                        placeholder="Instructions for the AI agent"
                        rows={6}
                        className="resize-y font-mono text-xs"
                      />
                      <p className="text-xs text-slate-500 mt-1">
                        Specific instructions for the AI when handling this node
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </ScrollArea>
        
        <DialogFooter className="pt-2 border-t border-slate-200 mt-2 flex-shrink-0">
          <div className="flex items-center w-full justify-between">
            <div className="text-xs text-slate-500 flex items-center">
              {isEditing ? "Editing existing node" : "Creating new node"}
            </div>
            <div className="flex gap-2">
              <Button onClick={() => setShowNodeEditor(false)} variant="outline" size="sm">
                Cancel
              </Button>
              <Button onClick={handleSubmit} size="sm" className="flex items-center gap-2">
                <Save className="h-4 w-4" />
                {isEditing ? "Save Changes" : "Add Node"}
              </Button>
            </div>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default NodeEditor;
