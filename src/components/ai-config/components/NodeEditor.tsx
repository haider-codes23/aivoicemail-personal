
import React from 'react';
import { XYPosition } from 'reactflow';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

export interface NodeFormData {
  name: string;
  text?: string;
  prompt?: string;
  type: string;
}

interface NodeEditorProps {
  showNodeEditor: boolean;
  setShowNodeEditor: (show: boolean) => void;
  nodeFormData: NodeFormData;
  setNodeFormData: (formData: NodeFormData) => void;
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
  return (
    <Dialog open={showNodeEditor} onOpenChange={setShowNodeEditor}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit Node" : "Add New Node"}</DialogTitle>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="name" className="col-span-1">
              Name
            </Label>
            <Input
              id="name"
              value={nodeFormData.name}
              onChange={(e) => setNodeFormData({...nodeFormData, name: e.target.value})}
              className="col-span-3"
              placeholder="Node name"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="type" className="col-span-1">
              Type
            </Label>
            <select
              id="type"
              value={nodeFormData.type}
              onChange={(e) => setNodeFormData({...nodeFormData, type: e.target.value})}
              className="col-span-3 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <option value="Default">Default</option>
              <option value="Vector DB Knowledge Base">Knowledge Base</option>
              <option value="End Call">End Call</option>
            </select>
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="text" className="col-span-1">
              Text
            </Label>
            <Textarea
              id="text"
              value={nodeFormData.text || ""}
              onChange={(e) => setNodeFormData({...nodeFormData, text: e.target.value})}
              className="col-span-3"
              placeholder="Node text (spoken to caller)"
              rows={3}
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="prompt" className="col-span-1">
              Prompt
            </Label>
            <Textarea
              id="prompt"
              value={nodeFormData.prompt || ""}
              onChange={(e) => setNodeFormData({...nodeFormData, prompt: e.target.value})}
              className="col-span-3"
              placeholder="AI prompt instructions"
              rows={5}
            />
          </div>
        </div>
        <DialogFooter>
          <Button onClick={() => setShowNodeEditor(false)} variant="outline">
            Cancel
          </Button>
          <Button onClick={handleSaveNodeChanges}>
            {isEditing ? "Save Changes" : "Add Node"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default NodeEditor;
