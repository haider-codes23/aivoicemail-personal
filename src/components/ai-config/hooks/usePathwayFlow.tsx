
import { useState, useEffect } from 'react';
import { useNodesState, useEdgesState } from 'reactflow';
import { usePathwayData } from './usePathwayData';
import { usePathwayNodes } from './usePathwayNodes';
import { usePathwayEdges } from './usePathwayEdges';
import { UsePathwayFlowProps } from './types';

export function usePathwayFlow({ pathwayId, userId }: UsePathwayFlowProps) {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  
  // Use our custom hooks for different parts of functionality
  const {
    loading,
    error,
    debugInfo,
    setDebugInfo,
    isSaving,
    isExpanded,
    toggleExpandView,
    savePathwayChanges,
    fetchPathway: fetchPathwayData
  } = usePathwayData({ pathwayId, userId });
  
  const {
    selectedNode,
    setSelectedNode,
    nodeFormData,
    setNodeFormData,
    isEditing,
    showNodeEditor,
    setShowNodeEditor,
    onNodeClick,
    handleNodeNameChange,
    handleNodeTextChange,
    handleNodePromptChange,
    handleNodeGlobalToggle,
    handleNodeGlobalLabelChange,
    handleEditNode,
    handleAddNode,
    handleDeleteNode,
    handleSaveNodeChanges
  } = usePathwayNodes(nodes, setNodes, onNodesChange, debugInfo, setDebugInfo);
  
  const {
    selectedEdge,
    setSelectedEdge,
    onConnect,
    onEdgeClick,
    handleEdgeLabelChange,
    handleDeleteEdge,
    handleCloseEdgeDetail,
    handleEditEdge
  } = usePathwayEdges(edges, setEdges, onEdgesChange, debugInfo, setDebugInfo);
  
  // Wrapper for savePathwayChanges to pass current nodes and edges
  const savePathway = () => savePathwayChanges(nodes, edges);
  
  // Wrapper for fetchPathwayData to update nodes and edges
  const fetchPathway = async () => {
    const flowData = await fetchPathwayData();
    if (flowData) {
      setNodes(flowData.nodes);
      setEdges(flowData.edges);
    }
  };
  
  // Fetch pathway data when component mounts
  useEffect(() => {
    if (pathwayId && userId) {
      fetchPathway();
    }
  }, [pathwayId, userId]);

  return {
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
    savePathwayChanges: savePathway,
    fetchPathway,
    // Setters
    setNodeFormData,
    setShowNodeEditor,
    setSelectedNode
  };
}
