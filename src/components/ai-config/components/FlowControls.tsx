
import React from 'react';
import { Button } from "@/components/ui/button";
import { Plus, Save, Maximize2, Minimize2 } from "lucide-react";

interface FlowControlsProps {
  loading: boolean;
  isSaving: boolean;
  isExpanded: boolean;
  pathwayId: string | null;
  onReload: () => void;
  onToggleExpandView: () => void;
  onAddNode: () => void;
  onSaveChanges: () => void;
}

const FlowControls: React.FC<FlowControlsProps> = ({
  loading,
  isSaving,
  isExpanded,
  pathwayId,
  onReload,
  onToggleExpandView,
  onAddNode,
  onSaveChanges
}) => {
  return (
    <div className="flex justify-between mb-2">
      <Button 
        variant="outline" 
        size="sm"
        onClick={onReload} 
        disabled={loading || !pathwayId}
      >
        Reload Pathway
      </Button>
      <div className="flex gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={onToggleExpandView}
          title={isExpanded ? "Minimize view" : "Maximize view"}
        >
          {isExpanded ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={onAddNode}
        >
          <Plus className="mr-2 h-4 w-4" />
          Add Node
        </Button>
        <Button
          variant="secondary"
          size="sm"
          onClick={onSaveChanges}
          disabled={isSaving}
        >
          <Save className="mr-2 h-4 w-4" />
          Save Changes
        </Button>
      </div>
    </div>
  );
};

export default FlowControls;
