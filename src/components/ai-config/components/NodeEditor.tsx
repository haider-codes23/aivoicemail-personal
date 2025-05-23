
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
import { Globe, Play, AlertCircle, Save, FileText, MessageSquare, Info } from "lucide-react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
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
    contentMode?: string;
  }>({});

  // Validate form on submit
  const validateForm = (): boolean => {
    const newErrors: {
      name?: string;
      globalLabel?: string;
      contentMode?: string;
    } = {};

    // Name is required
    if (!nodeFormData.name || nodeFormData.name.trim() === '') {
      newErrors.name = 'Node name is required';
    }

    // Global label is required if isGlobal is true
    if (isGlobal && (!nodeFormData.globalLabel || nodeFormData.globalLabel.trim() === '')) {
      newErrors.globalLabel = 'Global label is required for global nodes';
    }
    
    // Validate content based on node type and selected mode
    if (!isEndCall && nodeFormData.contentMode === 'text' && (!nodeFormData.text || nodeFormData.text.trim() === '')) {
      newErrors.contentMode = 'Text content is required when text mode is selected';
    }
    
    if (!isStart && !isEndCall && nodeFormData.contentMode === 'prompt' && (!nodeFormData.prompt || nodeFormData.prompt.trim() === '')) {
      newErrors.contentMode = 'AI prompt is required when prompt mode is selected';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  
  const handleSubmit = () => {
    if (validateForm()) {
      // Clear the non-selected content type before saving
      if (nodeFormData.contentMode === 'text') {
        setNodeFormData(prev => ({ ...prev, prompt: '' }));
      } else if (nodeFormData.contentMode === 'prompt') {
        setNodeFormData(prev => ({ ...prev, text: '' }));
      }
      
      handleSaveNodeChanges();
    }
  };
  
  const updateFormData = (field: keyof NodeFormData, value: any) => {
    setNodeFormData(prev => ({
      ...prev,
      [field]: value
    }));

    // Clear error for the field that was just updated
    if (errors[field as keyof typeof errors]) {
      setErrors(prev => ({
        ...prev,
        [field]: undefined
      }));
    }
  };
  
  // Helper to get node type description
  const getNodeTypeDescription = () => {
    switch (nodeFormData.type) {
      case 'Start':
        return "This node represents the beginning of the conversation. It's the first message the AI will say to the caller.";
      case 'End Call':
        return "This node ends the call. The AI will politely conclude the conversation when this node is reached.";
      case 'Vector DB Knowledge Base':
        return "This node accesses your knowledge base to answer questions based on your stored data.";
      case 'Default':
      default:
        return "A standard conversation node for handling regular dialogue and decision making.";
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
                      onChange={e => updateFormData('name', e.target.value)} 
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
                      onChange={e => updateFormData('type', e.target.value)} 
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50" 
                      disabled={isStart || isEditing}
                    >
                      <option value="Default">Default</option>
                      <option value="Vector DB Knowledge Base">Knowledge Base</option>
                      <option value="End Call">End Call</option>
                      {!isEditing && <option value="Start">Start</option>}
                    </select>
                    <div className="flex items-center mt-2 p-2 bg-blue-50 border border-blue-100 rounded text-xs text-blue-700">
                      <Info className="h-3 w-3 mr-1.5 flex-shrink-0" />
                      <p>{getNodeTypeDescription()}</p>
                    </div>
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
                      <p className="text-xs text-slate-500">Make this node available from every other node</p>
                    </div>
                    <Switch checked={isGlobal} onCheckedChange={checked => updateFormData('isGlobal', checked)} />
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
                          onChange={e => updateFormData('globalLabel', e.target.value)} 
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
                {!isEndCall && (
                  <>
                    <div>
                      <Label className="text-slate-600 mb-2 block">Content Type</Label>
                      <RadioGroup 
                        value={nodeFormData.contentMode} 
                        onValueChange={value => updateFormData('contentMode', value)}
                        className="flex flex-col space-y-2"
                      >
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="text" id="content-text" />
                          <Label htmlFor="content-text" className="flex items-center cursor-pointer">
                            <FileText className="h-4 w-4 mr-1.5 text-slate-500" />
                            Text Content
                          </Label>
                        </div>
                        
                        {!isStart && (
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="prompt" id="content-prompt" />
                            <Label htmlFor="content-prompt" className="flex items-center cursor-pointer">
                              <MessageSquare className="h-4 w-4 mr-1.5 text-slate-500" />
                              AI Prompt
                            </Label>
                          </div>
                        )}
                      </RadioGroup>
                      
                      {errors.contentMode && (
                        <p className="text-xs text-red-500 mt-1">{errors.contentMode}</p>
                      )}
                      
                      <p className="text-xs text-slate-500 mt-2 border-t border-slate-200 pt-2">
                        Choose one content type for this node. You cannot use both text and AI prompt.
                      </p>
                    </div>
                    
                    {nodeFormData.contentMode === 'text' && (
                      <div>
                        <Label htmlFor="text" className="text-slate-600">
                          Text {isStart ? "(Spoken to caller)" : ""}
                        </Label>
                        <div className="mt-1">
                          <Textarea 
                            id="text" 
                            value={nodeFormData.text || ""} 
                            onChange={e => updateFormData('text', e.target.value)} 
                            placeholder={isStart ? "Text spoken to the caller at the start of the call" : "Node text content"} 
                            rows={4} 
                            className={`resize-y ${errors.contentMode && nodeFormData.contentMode === 'text' ? "border-red-500" : ""}`}
                          />
                          <p className="text-xs text-slate-500 mt-1">
                            {isStart 
                              ? "This text will be spoken to the caller when the call begins" 
                              : "Text content that will be spoken to the caller when this node is activated"
                            }
                          </p>
                        </div>
                      </div>
                    )}
                    
                    {!isStart && nodeFormData.contentMode === 'prompt' && (
                      <div>
                        <Label htmlFor="prompt" className="text-slate-600">
                          AI Prompt
                        </Label>
                        <div className="mt-1">
                          <Textarea 
                            id="prompt" 
                            value={nodeFormData.prompt || ""} 
                            onChange={e => updateFormData('prompt', e.target.value)} 
                            placeholder="Instructions for the AI agent" 
                            rows={6} 
                            className={`resize-y font-mono text-xs ${errors.contentMode && nodeFormData.contentMode === 'prompt' ? "border-red-500" : ""}`}
                          />
                          <p className="text-xs text-slate-500 mt-1">
                            Specific instructions for the AI when handling this node. These are not spoken to the caller.
                          </p>
                        </div>
                      </div>
                    )}
                  </>
                )}
                
                {isEndCall && (
                  <div className="flex items-center p-2 bg-amber-50 border border-amber-100 rounded">
                    <AlertCircle className="h-4 w-4 mr-2 text-amber-500" />
                    <p className="text-xs text-amber-700">
                      End Call nodes don't require content. The AI will politely end the conversation when this node is reached.
                    </p>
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
