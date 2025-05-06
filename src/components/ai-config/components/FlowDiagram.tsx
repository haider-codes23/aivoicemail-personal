
import React from 'react';
import ReactFlow, {
  Controls,
  Background,
  Connection,
  Edge,
  Node,
  NodeTypes,
  ConnectionLineType,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { NodeData } from '../utils/pathwayUtils';
import NodeDetailPanel from '../NodeDetailPanel';
import EdgeDetailPanel from '../EdgeDetailPanel';
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
  ContextMenuSeparator,
} from "@/components/ui/context-menu";

interface FlowDiagramProps {
  nodes: Node[];
  edges: Edge[];
  nodeTypes: NodeTypes;
  onNodesChange: (changes: any) => void;
  onEdgesChange: (changes: any) => void;
  onConnect: (connection: Connection) => void;
  onNodeClick: (event: React.MouseEvent, node: Node) => void;
  onEdgeClick: (event: React.MouseEvent, edge: Edge) => void;
  selectedNode: NodeData | null;
  selectedEdge: Edge | null;
  onNodeClose: () => void;
  onNodeEdit: () => void;
  onNodeDelete: (nodeId: string) => void;
  onNodeGlobalChange: (isGlobal: boolean) => void;
  onNodeGlobalLabelChange: (globalLabel: string) => void;
  onNodeNameChange?: (name: string) => void;
  onNodeTextChange?: (text: string) => void;
  onNodePromptChange?: (prompt: string) => void;
  onEdgeClose: () => void;
  onEdgeEdit: () => void;
  onEdgeDelete: (edgeId: string) => void;
  onEdgeLabelChange: (newLabel: string) => void;
  onAddNode: () => void;
  onSaveChanges: () => void;
}

const FlowDiagram: React.FC<FlowDiagramProps> = ({
  nodes,
  edges,
  nodeTypes,
  onNodesChange,
  onEdgesChange,
  onConnect,
  onNodeClick,
  onEdgeClick,
  selectedNode,
  selectedEdge,
  onNodeClose,
  onNodeEdit,
  onNodeDelete,
  onNodeGlobalChange,
  onNodeGlobalLabelChange,
  onNodeNameChange,
  onNodeTextChange,
  onNodePromptChange,
  onEdgeClose,
  onEdgeEdit,
  onEdgeDelete,
  onEdgeLabelChange,
  onAddNode,
  onSaveChanges
}) => {
  return (
    <ContextMenu>
      <ContextMenuTrigger>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onNodeClick={onNodeClick}
          onEdgeClick={onEdgeClick}
          nodeTypes={nodeTypes}
          connectionLineType={ConnectionLineType.SmoothStep}
          fitView
          attributionPosition="bottom-right"
        >
          <Background />
          <Controls />
          
          <NodeDetailPanel 
            selectedNode={selectedNode} 
            onClose={onNodeClose} 
            onEdit={onNodeEdit}
            onDelete={selectedNode ? () => onNodeDelete(selectedNode.id) : undefined}
            onGlobalChange={onNodeGlobalChange}
            onGlobalLabelChange={onNodeGlobalLabelChange}
            onNameChange={onNodeNameChange}
            onTextChange={onNodeTextChange}
            onPromptChange={onNodePromptChange}
          />
          
          <EdgeDetailPanel
            selectedEdge={selectedEdge}
            onClose={onEdgeClose}
            onEdit={onEdgeEdit}
            onDelete={selectedEdge ? () => onEdgeDelete(selectedEdge.id) : undefined}
            onLabelChange={onEdgeLabelChange}
          />
        </ReactFlow>
      </ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuItem onClick={onAddNode}>
          Add New Node
        </ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem onClick={onSaveChanges}>
          Save Changes
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
};

export default FlowDiagram;
