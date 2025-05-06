import { useState, useCallback, useEffect } from 'react';
import {
  useNodesState,
  useEdgesState,
  addEdge,
  Connection,
  Node,
  Edge,
  XYPosition,
  MarkerType,
} from 'reactflow';
import { v4 as uuidv4 } from 'uuid';
import { supabase } from "@/integrations/supabase/client";
import { processPathwayData, NodeData } from '../utils/pathwayUtils';
import { toast } from "sonner";

interface UsePathwayFlowProps {
  pathwayId: string | null;
  userId: string;
}

export function usePathwayFlow({ pathwayId, userId }: UsePathwayFlowProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [debugInfo, setDebugInfo] = useState<any>(null);
  const [selectedNode, setSelectedNode] = useState<NodeData | null>(null);
  const [selectedEdge, setSelectedEdge] = useState<Edge | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [showNodeEditor, setShowNodeEditor] = useState(false);
  const [nodeFormData, setNodeFormData] = useState<{
    name: string;
    text?: string;
    prompt?: string;
    type: string;
    isGlobal: boolean;
    globalLabel: string;
  }>({
    name: '',
    text: '',
    prompt: '',
    type: 'Default',
    isGlobal: false,
    globalLabel: '',
  });
  const [newNodePosition, setNewNodePosition] = useState<XYPosition>({ x: 100, y: 100 });
  const [isSaving, setIsSaving] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  // Define the onConnect function
  const onConnect = useCallback((params: Connection) => {
    console.log("Connection created:", params);
    setEdges((eds) => addEdge(
      {
        ...params,
        id: `reactflow__edge-${params.source}-${params.target}`,
        type: 'smoothstep',
        animated: true,
        style: { stroke: '#888' },
        markerEnd: {
          type: MarkerType.ArrowClosed,
        },
        label: 'New connection'
      }, 
      eds
    ));
  }, [setEdges]);

  // Handle node click to show detailed information or edit
  const onNodeClick = useCallback((event: React.MouseEvent, node: any) => {
    console.log("Node clicked:", node);
    // Clear any selected edge when a node is clicked
    setSelectedEdge(null);
    
    // For the global config node, we need special handling
    if (node.id === 'global-config-node') {
      console.log("Global config node selected");
      setSelectedNode({
        id: 'global-config-node',
        type: 'Global Config',
        data: {
          name: 'Global Configuration',
          ...node.data
        }
      });
      return;
    }
    
    const originalNode = debugInfo?.nodes?.find((n: NodeData) => n.id === node.id);
    setSelectedNode(originalNode || null);
  }, [debugInfo?.nodes]);

  // Handle edge click to show detailed information
  const onEdgeClick = useCallback((event: React.MouseEvent, edge: Edge) => {
    console.log("Edge clicked:", edge);
    // Clear any selected node when an edge is clicked
    setSelectedNode(null);
    setSelectedEdge(edge);
  }, []);

  // Handle edge label change
  const handleEdgeLabelChange = useCallback((newLabel: string) => {
    if (selectedEdge) {
      console.log("Updating edge label:", selectedEdge.id, newLabel);
      setEdges((eds) => 
        eds.map((e) => 
          e.id === selectedEdge.id 
            ? { ...e, label: newLabel } 
            : e
        )
      );
      
      // Also update the selected edge to reflect changes
      setSelectedEdge((prevEdge) => 
        prevEdge ? { ...prevEdge, label: newLabel } : null
      );
    }
  }, [selectedEdge, setEdges]);

  // Handle toggling global status of a node
  const handleNodeGlobalToggle = useCallback((isGlobal: boolean) => {
    if (selectedNode) {
      console.log("Updating node global status:", selectedNode.id, isGlobal);
      
      // Update nodes state to reflect the change
      setNodes((nds) => 
        nds.map((n) => 
          n.id === selectedNode.id 
            ? { 
                ...n, 
                data: { 
                  ...n.data, 
                  isGlobal: isGlobal,
                  // Apply visual indication for global nodes
                  style: isGlobal ? { borderColor: '#10B981' } : {}
                } 
              } 
            : n
        )
      );
      
      // Update the selected node to reflect changes
      setSelectedNode((prevNode) => 
        prevNode ? { 
          ...prevNode, 
          data: { 
            ...prevNode.data, 
            isGlobal: isGlobal 
          } 
        } : null
      );
      
      // Also update debugInfo to keep it in sync
      if (debugInfo && debugInfo.nodes) {
        setDebugInfo({
          ...debugInfo,
          nodes: debugInfo.nodes.map((n: NodeData) => 
            n.id === selectedNode.id 
              ? { ...n, data: { ...n.data, isGlobal: isGlobal } } 
              : n
          )
        });
      }
    }
  }, [selectedNode, setNodes, debugInfo]);

  // Handle changing the global label of a node
  const handleNodeGlobalLabelChange = useCallback((globalLabel: string) => {
    if (selectedNode) {
      console.log("Updating node global label:", selectedNode.id, globalLabel);
      
      // Update nodes state to reflect the change
      setNodes((nds) => 
        nds.map((n) => 
          n.id === selectedNode.id 
            ? { 
                ...n, 
                data: { 
                  ...n.data, 
                  globalLabel: globalLabel 
                } 
              } 
            : n
        )
      );
      
      // Update the selected node to reflect changes
      setSelectedNode((prevNode) => 
        prevNode ? { 
          ...prevNode, 
          data: { 
            ...prevNode.data, 
            globalLabel: globalLabel 
          } 
        } : null
      );
      
      // Also update debugInfo to keep it in sync
      if (debugInfo && debugInfo.nodes) {
        setDebugInfo({
          ...debugInfo,
          nodes: debugInfo.nodes.map((n: NodeData) => 
            n.id === selectedNode.id 
              ? { ...n, data: { ...n.data, globalLabel: globalLabel } } 
              : n
          )
        });
      }
    }
  }, [selectedNode, setNodes, debugInfo]);

  // Handle editing node
  const handleEditNode = () => {
    if (selectedNode) {
      // Populate the form with selected node data, including global properties
      setNodeFormData({
        name: selectedNode.data.name || '',
        text: selectedNode.data.text || '',
        prompt: selectedNode.data.prompt || '',
        type: selectedNode.type || 'Default',
        isGlobal: selectedNode.data.isGlobal || false,
        globalLabel: selectedNode.data.globalLabel || '',
      });
      setIsEditing(true);
      setShowNodeEditor(true);
    }
  };

  // Handle adding new node
  const handleAddNode = () => {
    // Generate center position based on viewport if available
    let position = { x: 100, y: 100 };
    if (nodes.length > 0) {
      // Calculate average position of existing nodes
      const sumX = nodes.reduce((sum, node) => sum + (node.position?.x || 0), 0);
      const sumY = nodes.reduce((sum, node) => sum + (node.position?.y || 0), 0);
      position = {
        x: sumX / nodes.length + 100,
        y: sumY / nodes.length
      };
    }
    
    setNewNodePosition(position);
    setNodeFormData({
      name: 'New Node',
      text: '',
      prompt: '',
      type: 'Default',
      isGlobal: false,
      globalLabel: '',
    });
    setIsEditing(false);
    setShowNodeEditor(true);
  };
  
  // Handle deleting a node
  const handleDeleteNode = useCallback((nodeId: string) => {
    // Don't allow deleting the global config node
    if (nodeId === 'global-config-node') {
      toast.error("Cannot delete the global configuration node");
      return;
    }
    
    // Get the node to be deleted for additional processing
    const nodeToDelete = nodes.find(node => node.id === nodeId);
    if (!nodeToDelete) return;
    
    // Delete the node from ReactFlow state
    setNodes(nodes => nodes.filter(node => node.id !== nodeId));
    
    // Delete any connected edges
    setEdges(edges => edges.filter(edge => 
      edge.source !== nodeId && edge.target !== nodeId
    ));
    
    // Update debugInfo to keep it in sync
    if (debugInfo && debugInfo.nodes) {
      setDebugInfo({
        ...debugInfo,
        nodes: debugInfo.nodes.filter((node: NodeData) => node.id !== nodeId)
      });
    }
    
    // If we were deleting the currently selected node, clear selection
    if (selectedNode && selectedNode.id === nodeId) {
      setSelectedNode(null);
    }
    
    toast.success("Node deleted successfully");
  }, [nodes, setNodes, setEdges, debugInfo, selectedNode]);
  
  // Handle deleting an edge
  const handleDeleteEdge = useCallback((edgeId: string) => {
    // Delete the edge from ReactFlow state
    setEdges(edges => edges.filter(edge => edge.id !== edgeId));
    
    // Update debugInfo to keep it in sync
    if (debugInfo && debugInfo.edges) {
      setDebugInfo({
        ...debugInfo,
        edges: debugInfo.edges.filter((edge: any) => edge.id !== edgeId)
      });
    }
    
    // If we were deleting the currently selected edge, clear selection
    if (selectedEdge && selectedEdge.id === edgeId) {
      setSelectedEdge(null);
    }
    
    toast.success("Connection deleted successfully");
  }, [setEdges, debugInfo, selectedEdge]);

  // Handle saving node edits or creating new node
  const handleSaveNodeChanges = () => {
    if (isEditing && selectedNode) {
      // Update existing node
      setNodes((nds) =>
        nds.map((node) => {
          if (node.id === selectedNode.id) {
            // Update the node data
            const updatedData = {
              ...node.data,
              label: nodeFormData.name,
              name: nodeFormData.name,
              nodeType: nodeFormData.type,
              // Include global properties
              isGlobal: nodeFormData.isGlobal || false,
              globalLabel: nodeFormData.globalLabel || '',
            };
            
            // Add text or prompt if provided
            if (nodeFormData.text) {
              updatedData.text = nodeFormData.text;
              updatedData.tooltip = nodeFormData.text;
            }
            
            if (nodeFormData.prompt) {
              updatedData.prompt = nodeFormData.prompt;
              updatedData.promptPreview = nodeFormData.prompt.substring(0, 100) + 
                (nodeFormData.prompt.length > 100 ? '...' : '');
            }
            
            return {
              ...node,
              data: updatedData,
              type: nodeFormData.type !== 'Global Config' ? 'custom' : node.type,
            };
          }
          return node;
        })
      );
      
      // Also update the debugInfo to keep it in sync
      if (debugInfo && debugInfo.nodes) {
        setDebugInfo({
          ...debugInfo,
          nodes: debugInfo.nodes.map((node: NodeData) => {
            if (node.id === selectedNode.id) {
              return {
                ...node,
                type: nodeFormData.type,
                data: {
                  ...node.data,
                  name: nodeFormData.name,
                  text: nodeFormData.text || node.data.text,
                  prompt: nodeFormData.prompt || node.data.prompt,
                  // Include global properties
                  isGlobal: nodeFormData.isGlobal || false,
                  globalLabel: nodeFormData.globalLabel || '',
                }
              };
            }
            return node;
          })
        });
      }
    } else {
      // Create a new node
      const newNodeId = `node-${uuidv4()}`;
      
      // Determine if this is a start node
      const isStart = nodeFormData.type === 'Start';
      
      // Create the new node
      const newNode: Node = {
        id: newNodeId,
        position: newNodePosition,
        type: 'custom',
        data: {
          label: nodeFormData.name,
          name: nodeFormData.name,
          nodeType: nodeFormData.type,
          text: nodeFormData.text || undefined,
          tooltip: nodeFormData.text || '',
          prompt: nodeFormData.prompt || undefined,
          promptPreview: nodeFormData.prompt ? 
            nodeFormData.prompt.substring(0, 100) + (nodeFormData.prompt.length > 100 ? '...' : '') : 
            undefined,
          isStart: isStart,
          isGlobalConfig: nodeFormData.type === 'Global Config',
          // Include global properties
          isGlobal: nodeFormData.isGlobal || false,
          globalLabel: nodeFormData.globalLabel || '',
        }
      };
      
      // Add the node to the flow
      setNodes((nds) => [...nds, newNode]);
      
      // Add node to debugInfo
      if (debugInfo) {
        const newDebugNode: NodeData = {
          id: newNodeId,
          type: nodeFormData.type,
          data: {
            name: nodeFormData.name,
            text: nodeFormData.text || undefined,
            prompt: nodeFormData.prompt || undefined,
            isStart: isStart,
            // Include global properties
            isGlobal: nodeFormData.isGlobal || false,
            globalLabel: nodeFormData.globalLabel || '',
          },
          position: newNodePosition
        };
        
        setDebugInfo({
          ...debugInfo,
          nodes: [...(debugInfo.nodes || []), newDebugNode]
        });
      }
    }
    
    // Close the editor
    setShowNodeEditor(false);
    setSelectedNode(null);
  };

  // Close edge detail panel
  const handleCloseEdgeDetail = () => {
    setSelectedEdge(null);
  };

  // Edit edge (placeholder for future functionality)
  const handleEditEdge = () => {
    console.log("Edit edge:", selectedEdge);
    // The current implementation already allows editing via the panel
  };

  // Toggle expand/minimize view
  const toggleExpandView = () => {
    setIsExpanded(prev => !prev);
  };

  // Save changes to the database and update Bland AI
  const savePathwayChanges = async () => {
    if (!userId) {
      toast.error("Missing user ID");
      return;
    }
    
    if (!pathwayId) {
      toast.error("Missing pathway ID");
      return;
    }
    
    setIsSaving(true);
    console.log("=== Starting savePathwayChanges ===");
    console.log("User ID:", userId);
    console.log("Pathway ID:", pathwayId);
    console.log("Nodes count:", nodes.length);
    console.log("Edges count:", edges.length);
    
    try {
      // Prepare data for saving - ensure it's compatible with the database schema
      const pathwayData: {
        nodes: any[];
        edges: any[];
        globalConfig?: any;
      } = {
        nodes: nodes.map(node => {
          // Find the original node in debugInfo to preserve all data
          const originalNode = debugInfo?.nodes?.find((n: NodeData) => n.id === node.id);
          
          // For standard nodes
          if (originalNode) {
            return {
              id: originalNode.id,
              data: {
                ...originalNode.data,
                name: node.data.label || originalNode.data.name,
                text: node.data.text || originalNode.data.text,
                prompt: node.data.prompt || originalNode.data.prompt,
                isGlobal: node.data.isGlobal || false,
                globalLabel: node.data.globalLabel || ''
              },
              position: node.position,
              type: node.data.nodeType || originalNode.type
            };
          }
          
          // For new nodes that don't exist in originalNode
          return {
            id: node.id,
            type: node.data.nodeType || 'Default',
            data: {
              name: node.data.label,
              text: node.data.text,
              prompt: node.data.prompt,
              isStart: node.data.isStart || false,
              isGlobal: node.data.isGlobal || false,
              globalLabel: node.data.globalLabel || ''
            },
            position: node.position
          };
        }),
        edges: edges.map(edge => ({
          id: edge.id,
          source: edge.source,
          target: edge.target,
          label: typeof edge.label === 'string' ? edge.label : ''
        }))
      };
      
      // Preserve global config if it exists
      if (debugInfo && debugInfo.globalConfig) {
        pathwayData.globalConfig = debugInfo.globalConfig;
      }
      
      console.log("Saving pathway data to Supabase...");
      
      // Save to Supabase - cast the pathway_data to Json type to satisfy TypeScript
      const { error: updateError } = await supabase
        .from('user_settings')
        .update({ pathway_data: pathwayData as any })
        .eq('user_id', userId);
        
      if (updateError) {
        console.error("Error saving pathway data to Supabase:", updateError);
        throw new Error(`Failed to save to Supabase: ${updateError.message}`);
      }
      
      console.log("Successfully saved pathway data to Supabase");
      console.log("Now calling edge function to update Bland AI pathway...");
      
      // Call the edge function to update the pathway in Bland AI
      const { data: functionResponse, error: functionError } = await supabase.functions.invoke('update-pathway-changes', {
        body: {
          userId,
          pathwayId,
          pathwayData
        }
      });
      
      if (functionError) {
        console.error("Error calling update-pathway-changes function:", functionError);
        throw new Error(`Failed to update pathway in Bland AI: ${functionError.message}`);
      }
      
      console.log("Edge function response:", functionResponse);
      
      toast.success("Pathway changes saved successfully");
    } catch (err) {
      console.error("Error saving pathway:", err);
      toast.error(err instanceof Error ? err.message : "Unknown error occurred");
    } finally {
      console.log("=== Completed savePathwayChanges ===");
      setIsSaving(false);
    }
  };

  const fetchPathway = useCallback(async () => {
    if (!pathwayId || !userId) {
      setError("Missing pathway ID or user ID");
      return;
    }
    
    setLoading(true);
    setError(null);
    setDebugInfo(null);
    
    try {
      console.log("Fetching pathway with ID:", pathwayId);
      console.log("User ID:", userId);
      
      // Use the Supabase client to invoke the edge function
      const { data, error: invokeError } = await supabase.functions.invoke('get-bland-pathway', {
        body: {
          pathwayId,
          userId
        },
      });
      
      if (invokeError) {
        console.error("Error invoking function:", invokeError);
        throw new Error(`Failed to fetch pathway: ${invokeError.message}`);
      }
      
      if (!data) {
        console.error("No data returned from edge function");
        throw new Error("No data returned from edge function");
      }
      
      console.log("Pathway data received:", data);
      
      setDebugInfo(data);
      
      const flowData = processPathwayData(data);
      console.log("Processed flow data:", flowData);
      
      setNodes(flowData.nodes);
      setEdges(flowData.edges);
      
    } catch (err) {
      console.error("Error fetching pathway:", err);
      setError(err instanceof Error ? err.message : "Unknown error occurred");
    } finally {
      setLoading(false);
    }
  }, [pathwayId, userId, setNodes, setEdges]);

  // Fetch pathway data when component mounts
  useEffect(() => {
    if (pathwayId && userId) {
      fetchPathway();
    }
  }, [fetchPathway, pathwayId, userId]);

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
    newNodePosition,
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
  };
}
