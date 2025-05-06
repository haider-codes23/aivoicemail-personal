
import { useRef } from 'react';
import { NodeTypes } from 'reactflow';
import 'reactflow/dist/style.css';
import CustomNode from './CustomNode';
import PathwayLoadingState from './PathwayLoadingState';
import { usePathwayFlow } from './hooks/usePathwayFlow';
import FlowControls from './components/FlowControls';
import FlowDiagram from './components/FlowDiagram';
import NodeEditor from './components/NodeEditor';

interface PathwayViewerProps {
  pathwayId: string | null;
  userId: string;
}

// Define the node types for ReactFlow
const nodeTypes: NodeTypes = {
  custom: CustomNode,
};

export default function PathwayViewer({ pathwayId, userId }: PathwayViewerProps) {
  // Reference to reactflow wrapper for getting viewport information
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  
  // Use custom hook to manage flow state and logic
  const {
    // State
    loading,
    error,
    nodes,
    edges,
    debugInfo,
    selectedNode,
    selectedEdge,
    isEditing,
    showNodeEditor,
    nodeFormData,
    isSaving,
    isExpanded,
    // Handlers
    onNodesChange,
    onEdgesChange,
    onConnect,
    onNodeClick,
    onEdgeClick,
    handleEdgeLabelChange,
    handleNodeGlobalToggle,
    handleNodeGlobalLabelChange,
    handleNodeNameChange,
    handleNodeTextChange,
    handleNodePromptChange,
    handleEditNode,
    handleAddNode,
    handleDeleteNode,
    handleDeleteEdge,
    handleSaveNodeChanges,
    handleCloseEdgeDetail,
    handleEditEdge,
    toggleExpandView,
    savePathwayChanges,
    fetchPathway,
    // Setters
    setNodeFormData,
    setShowNodeEditor,
    setSelectedNode
  } = usePathwayFlow({ pathwayId, userId });

  return (
    <div className="flex flex-col gap-2">
      <FlowControls
        loading={loading}
        isSaving={isSaving}
        isExpanded={isExpanded}
        pathwayId={pathwayId}
        onReload={fetchPathway}
        onToggleExpandView={toggleExpandView}
        onAddNode={handleAddNode}
        onSaveChanges={savePathwayChanges}
      />
      
      <div className={`border border-gray-200 rounded-md ${isExpanded ? 'h-[calc(100vh-200px)]' : 'h-[600px]'} transition-height duration-300 ease-in-out`} ref={reactFlowWrapper}>
        <PathwayLoadingState 
          loading={loading}
          error={error}
          debugInfo={debugInfo}
          onRetry={fetchPathway}
        />
        
        {!loading && !error && (
          <FlowDiagram
            nodes={nodes}
            edges={edges}
            nodeTypes={nodeTypes}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onNodeClick={onNodeClick}
            onEdgeClick={onEdgeClick}
            selectedNode={selectedNode}
            selectedEdge={selectedEdge}
            onNodeClose={() => setSelectedNode(null)}
            onNodeEdit={handleEditNode}
            onNodeDelete={handleDeleteNode}
            onNodeGlobalChange={handleNodeGlobalToggle}
            onNodeGlobalLabelChange={handleNodeGlobalLabelChange}
            onNodeNameChange={handleNodeNameChange}
            onNodeTextChange={handleNodeTextChange}
            onNodePromptChange={handleNodePromptChange}
            onEdgeClose={handleCloseEdgeDetail}
            onEdgeEdit={handleEditEdge}
            onEdgeDelete={handleDeleteEdge}
            onEdgeLabelChange={handleEdgeLabelChange}
            onAddNode={handleAddNode}
            onSaveChanges={savePathwayChanges}
          />
        )}
      </div>
      
      <NodeEditor
        showNodeEditor={showNodeEditor}
        setShowNodeEditor={setShowNodeEditor}
        nodeFormData={nodeFormData}
        setNodeFormData={setNodeFormData}
        isEditing={isEditing}
        handleSaveNodeChanges={handleSaveNodeChanges}
      />
    </div>
  );
}
