
import { useState, useCallback } from 'react';
import { Node, NodeChange } from 'reactflow';
import { v4 as uuidv4 } from 'uuid';
import { toast } from "sonner";
import { NodeData } from '../utils/pathwayUtils';
import { NodeFormData } from './types';

export function usePathwayNodes(
  nodes: Node[],
  setNodes: (nodes: Node[] | ((nds: Node[]) => Node[])) => void,
  onNodesChange: (changes: NodeChange[]) => void,
  debugInfo: any,
  setDebugInfo: (debugInfo: any) => void
) {
  const [selectedNode, setSelectedNode] = useState<NodeData | null>(null);
  const [nodeFormData, setNodeFormData] = useState<NodeFormData>({
    name: '',
    text: '',
    prompt: '',
    type: 'Default',
    isGlobal: false,
    globalLabel: '',
    contentMode: 'text', // Default to text mode
  });
  const [isEditing, setIsEditing] = useState(false);
  const [showNodeEditor, setShowNodeEditor] = useState(false);
  const [newNodePosition, setNewNodePosition] = useState({ x: 100, y: 100 });

  // Handle node click to show detailed information or edit
  const onNodeClick = useCallback((event: React.MouseEvent, node: any) => {
    console.log("Node clicked:", node);
    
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

  // Handle node name change
  const handleNodeNameChange = useCallback((newName: string) => {
    if (selectedNode) {
      console.log("Updating node name:", selectedNode.id, newName);
      
      // Update nodes state to reflect the change
      setNodes((nds) => 
        nds.map((n) => 
          n.id === selectedNode.id 
            ? { 
                ...n, 
                data: { 
                  ...n.data, 
                  label: newName,
                  name: newName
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
            name: newName,
            label: newName
          } 
        } : null
      );
      
      // Also update debugInfo to keep it in sync
      if (debugInfo && debugInfo.nodes) {
        setDebugInfo({
          ...debugInfo,
          nodes: debugInfo.nodes.map((n: NodeData) => 
            n.id === selectedNode.id 
              ? { ...n, data: { ...n.data, name: newName } } 
              : n
          )
        });
      }
    }
  }, [selectedNode, setNodes, debugInfo, setDebugInfo]);

  // Handle node text change
  const handleNodeTextChange = useCallback((newText: string) => {
    if (selectedNode) {
      console.log("Updating node text:", selectedNode.id, newText);
      
      // Update nodes state to reflect the change
      setNodes((nds) => 
        nds.map((n) => 
          n.id === selectedNode.id 
            ? { 
                ...n, 
                data: { 
                  ...n.data, 
                  text: newText,
                  tooltip: newText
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
            text: newText 
          } 
        } : null
      );
      
      // Also update debugInfo to keep it in sync
      if (debugInfo && debugInfo.nodes) {
        setDebugInfo({
          ...debugInfo,
          nodes: debugInfo.nodes.map((n: NodeData) => 
            n.id === selectedNode.id 
              ? { ...n, data: { ...n.data, text: newText } } 
              : n
          )
        });
      }
    }
  }, [selectedNode, setNodes, debugInfo, setDebugInfo]);

  // Handle node prompt change
  const handleNodePromptChange = useCallback((newPrompt: string) => {
    if (selectedNode) {
      console.log("Updating node prompt:", selectedNode.id, newPrompt);
      
      const promptPreview = newPrompt ? 
        newPrompt.substring(0, 100) + (newPrompt.length > 100 ? '...' : '') :
        undefined;
      
      // Update nodes state to reflect the change
      setNodes((nds) => 
        nds.map((n) => 
          n.id === selectedNode.id 
            ? { 
                ...n, 
                data: { 
                  ...n.data, 
                  prompt: newPrompt,
                  promptPreview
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
            prompt: newPrompt 
          } 
        } : null
      );
      
      // Also update debugInfo to keep it in sync
      if (debugInfo && debugInfo.nodes) {
        setDebugInfo({
          ...debugInfo,
          nodes: debugInfo.nodes.map((n: NodeData) => 
            n.id === selectedNode.id 
              ? { ...n, data: { ...n.data, prompt: newPrompt } } 
              : n
          )
        });
      }
    }
  }, [selectedNode, setNodes, debugInfo, setDebugInfo]);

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
  }, [selectedNode, setNodes, debugInfo, setDebugInfo]);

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
  }, [selectedNode, setNodes, debugInfo, setDebugInfo]);

  // Handle editing node
  const handleEditNode = useCallback(() => {
    if (selectedNode) {
      // Determine the content mode based on existing data
      const hasText = !!selectedNode.data.text && selectedNode.data.text.trim() !== '';
      const hasPrompt = !!selectedNode.data.prompt && selectedNode.data.prompt.trim() !== '';
      const contentMode = hasPrompt ? 'prompt' : 'text';
      
      // Populate the form with selected node data, including content mode
      setNodeFormData({
        name: selectedNode.data.name || '',
        text: selectedNode.data.text || '',
        prompt: selectedNode.data.prompt || '',
        type: selectedNode.type || 'Default',
        isGlobal: selectedNode.data.isGlobal || false,
        globalLabel: selectedNode.data.globalLabel || '',
        contentMode: contentMode,
      });
      setIsEditing(true);
      setShowNodeEditor(true);
    }
  }, [selectedNode]);

  // Handle adding new node
  const handleAddNode = useCallback(() => {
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
      contentMode: 'text', // Default to text mode for new nodes
    });
    setIsEditing(false);
    setShowNodeEditor(true);
  }, [nodes]);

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
  }, [nodes, setNodes, debugInfo, setDebugInfo, selectedNode]);

  // Handle saving node edits or creating new node
  const handleSaveNodeChanges = useCallback(() => {
    // Validate required fields
    if (!nodeFormData.name || nodeFormData.name.trim() === '') {
      toast.error("Node name is required");
      return;
    }
    
    if (nodeFormData.isGlobal && (!nodeFormData.globalLabel || nodeFormData.globalLabel.trim() === '')) {
      toast.error("Global label is required for global nodes");
      return;
    }
    
    // Validate content based on content mode
    const isEndCall = nodeFormData.type === 'End Call';
    const isStart = nodeFormData.type === 'Start';
    
    if (!isEndCall) {
      if (nodeFormData.contentMode === 'text' && (!nodeFormData.text || nodeFormData.text.trim() === '')) {
        toast.error("Text content is required when using text mode");
        return;
      }
      
      if (!isStart && nodeFormData.contentMode === 'prompt' && (!nodeFormData.prompt || nodeFormData.prompt.trim() === '')) {
        toast.error("AI prompt is required when using prompt mode");
        return;
      }
    }
    
    // Clear the non-active content field
    const updatedNodeFormData = { ...nodeFormData };
    if (nodeFormData.contentMode === 'text') {
      updatedNodeFormData.prompt = '';
    } else if (nodeFormData.contentMode === 'prompt') {
      updatedNodeFormData.text = '';
    }
    
    if (isEditing && selectedNode) {
      // Update existing node
      setNodes((nds) =>
        nds.map((node) => {
          if (node.id === selectedNode.id) {
            // Update the node data
            const updatedData = {
              ...node.data,
              label: updatedNodeFormData.name,
              name: updatedNodeFormData.name,
              nodeType: updatedNodeFormData.type,
              // Include global properties
              isGlobal: updatedNodeFormData.isGlobal || false,
              globalLabel: updatedNodeFormData.globalLabel || '',
            };
            
            // Add text or prompt if provided
            if (updatedNodeFormData.contentMode === 'text' && updatedNodeFormData.text) {
              updatedData.text = updatedNodeFormData.text;
              updatedData.tooltip = updatedNodeFormData.text;
              updatedData.prompt = ''; // Clear prompt
              updatedData.promptPreview = undefined;
            }
            
            if (updatedNodeFormData.contentMode === 'prompt' && updatedNodeFormData.prompt) {
              updatedData.prompt = updatedNodeFormData.prompt;
              updatedData.promptPreview = updatedNodeFormData.prompt.substring(0, 100) + 
                (updatedNodeFormData.prompt.length > 100 ? '...' : '');
              updatedData.text = ''; // Clear text
              updatedData.tooltip = 'AI prompt: ' + updatedData.promptPreview;
            }
            
            return {
              ...node,
              data: updatedData,
              type: updatedNodeFormData.type !== 'Global Config' ? 'custom' : node.type,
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
                type: updatedNodeFormData.type,
                data: {
                  ...node.data,
                  name: updatedNodeFormData.name,
                  text: updatedNodeFormData.contentMode === 'text' ? updatedNodeFormData.text : '',
                  prompt: updatedNodeFormData.contentMode === 'prompt' ? updatedNodeFormData.prompt : '',
                  // Include global properties
                  isGlobal: updatedNodeFormData.isGlobal || false,
                  globalLabel: updatedNodeFormData.globalLabel || '',
                }
              };
            }
            return node;
          })
        });
      }
      
      toast.success("Node updated successfully");
    } else {
      // Create a new node
      const newNodeId = `node-${uuidv4()}`;
      
      // Determine if this is a start node
      const isStart = updatedNodeFormData.type === 'Start';
      
      // Create the new node with content based on the selected mode
      const newNode: Node = {
        id: newNodeId,
        position: newNodePosition,
        type: 'custom',
        data: {
          label: updatedNodeFormData.name,
          name: updatedNodeFormData.name,
          nodeType: updatedNodeFormData.type,
          isStart: isStart,
          isGlobalConfig: updatedNodeFormData.type === 'Global Config',
          isGlobal: updatedNodeFormData.isGlobal || false,
          globalLabel: updatedNodeFormData.globalLabel || '',
        }
      };
      
      // Set the appropriate content based on mode
      if (updatedNodeFormData.contentMode === 'text') {
        newNode.data.text = updatedNodeFormData.text;
        newNode.data.tooltip = updatedNodeFormData.text;
      } else if (updatedNodeFormData.contentMode === 'prompt') {
        newNode.data.prompt = updatedNodeFormData.prompt;
        newNode.data.promptPreview = updatedNodeFormData.prompt 
          ? updatedNodeFormData.prompt.substring(0, 100) + (updatedNodeFormData.prompt.length > 100 ? '...' : '') 
          : undefined;
        newNode.data.tooltip = 'AI prompt: ' + newNode.data.promptPreview;
      }
      
      // Add the node to the flow
      setNodes((nds) => [...nds, newNode]);
      
      // Add node to debugInfo
      if (debugInfo) {
        const newDebugNode: NodeData = {
          id: newNodeId,
          type: updatedNodeFormData.type,
          data: {
            name: updatedNodeFormData.name,
            text: updatedNodeFormData.contentMode === 'text' ? updatedNodeFormData.text : undefined,
            prompt: updatedNodeFormData.contentMode === 'prompt' ? updatedNodeFormData.prompt : undefined,
            isStart: isStart,
            // Include global properties
            isGlobal: updatedNodeFormData.isGlobal || false,
            globalLabel: updatedNodeFormData.globalLabel || '',
          },
          position: newNodePosition
        };
        
        setDebugInfo({
          ...debugInfo,
          nodes: [...(debugInfo.nodes || []), newDebugNode]
        });
      }
      
      toast.success("Node created successfully");
    }
    
    // Close the editor
    setShowNodeEditor(false);
    setSelectedNode(null);
  }, [isEditing, selectedNode, nodeFormData, newNodePosition, setNodes, debugInfo, setDebugInfo]);

  return {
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
  };
}
