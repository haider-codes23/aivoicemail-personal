
import { useCallback, useEffect, useState, useRef } from 'react';
import ReactFlow, {
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  Connection,
  MarkerType,
  ConnectionLineType,
  Node,
  Edge,
  useReactFlow,
  Panel,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { supabase } from "@/integrations/supabase/client";
import CustomNode from './CustomNode';
import NodeDetailPanel from './NodeDetailPanel';
import PathwayLoadingState from './PathwayLoadingState';
import { processPathwayData } from './utils/pathwayUtils';
import { Button } from "@/components/ui/button";
import { Plus, Save, Edit2, X } from "lucide-react";
import NodeEditorDialog from './NodeEditorDialog';
import { toast } from "sonner";

interface NodeData {
  id: string;
  data: {
    name: string;
    text?: string;
    prompt?: string;
    isStart?: boolean;
    [key: string]: any;
  };
  type: string;
  position?: {
    x: number;
    y: number;
  };
}

interface PathwayViewerProps {
  pathwayId: string | null;
  userId: string;
}

// Define the node types for ReactFlow
const nodeTypes = {
  custom: CustomNode,
};

export default function PathwayViewer({ pathwayId, userId }: PathwayViewerProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [debugInfo, setDebugInfo] = useState<any>(null);
  const [selectedNode, setSelectedNode] = useState<NodeData | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showNodeEditor, setShowNodeEditor] = useState(false);
  const reactFlowInstance = useReactFlow();
  const nextNodeIdRef = useRef(100); // Start with high numbers to avoid ID conflicts
  
  // Track active editing mode
  const [editMode, setEditMode] = useState<'nodes' | 'edges' | null>(null);
  
  const onConnect = useCallback((params: Connection) => {
    // Create a unique ID for the new edge
    const edgeId = `e${params.source}-${params.target}`;
    
    // Create the new edge with a label
    const newEdge: Edge = {
      ...params,
      id: edgeId,
      type: 'smoothstep',
      animated: true,
      label: 'New Connection',
      style: { stroke: '#888' },
      markerEnd: {
        type: MarkerType.ArrowClosed,
      },
    };
    
    setEdges((eds) => addEdge(newEdge, eds));
    
    // Show toast notification
    toast.success("Edge created! You can click Save to persist your changes.");
  }, [setEdges]);
  
  // Handle node click to show detailed information
  const onNodeClick = useCallback((event: React.MouseEvent, node: any) => {
    console.log("Node clicked:", node);
    
    if (editMode === 'nodes' && isEditing) {
      // In edit mode, clicking a node should open the node editor
      const originalNode = debugInfo?.nodes?.find((n: NodeData) => n.id === node.id);
      setSelectedNode(originalNode || node);
      setShowNodeEditor(true);
      return;
    }
    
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
  }, [debugInfo?.nodes, editMode, isEditing]);
  
  // Function to add a new node
  const addNewNode = useCallback(() => {
    if (!reactFlowInstance) return;
    
    const center = reactFlowInstance.getViewport();
    const nodeId = `node-${nextNodeIdRef.current++}`;
    
    const newNode: Node = {
      id: nodeId,
      type: 'custom',
      position: {
        x: center.x,
        y: center.y,
      },
      data: {
        name: 'New Node',
        label: 'New Node',
        nodeType: 'Default',
        text: '',
        prompt: '',
        isGlobalConfig: false
      }
    };
    
    setNodes((nds) => nds.concat(newNode));
    
    // Open the node editor for the new node
    setSelectedNode({
      id: nodeId,
      type: 'Default',
      data: {
        name: 'New Node',
        text: '',
        prompt: '',
      },
      position: { x: center.x, y: center.y }
    });
    setShowNodeEditor(true);
    
    // Show toast notification
    toast.success("Node created! Edit it now and click Save when done.");
  }, [reactFlowInstance, setNodes]);

  // Function to update a node's data
  const handleUpdateNode = useCallback((nodeId: string, newData: any) => {
    setNodes((nds) =>
      nds.map((n) => {
        if (n.id === nodeId) {
          return {
            ...n,
            data: {
              ...n.data,
              ...newData,
              label: newData.name || n.data.label,
            },
          };
        }
        return n;
      })
    );
    
    // Update the original data in debugInfo for future reference
    if (debugInfo && debugInfo.nodes) {
      setDebugInfo((prev: any) => {
        const updatedNodes = prev.nodes.map((n: NodeData) => {
          if (n.id === nodeId) {
            return { ...n, data: { ...n.data, ...newData } };
          }
          return n;
        });
        return { ...prev, nodes: updatedNodes };
      });
    }
    
    setShowNodeEditor(false);
    setSelectedNode(null);
    
    // Show toast notification
    toast.success("Node updated! Click Save to persist your changes.");
  }, [setNodes, debugInfo]);

  // Function to save changes to the database
  const saveChanges = async () => {
    if (!userId || !pathwayId) {
      toast.error("Missing user ID or pathway ID");
      return;
    }
    
    setIsSaving(true);
    
    try {
      // Convert ReactFlow nodes and edges back to Bland AI format
      const pathwayData = {
        nodes: nodes.map(node => {
          // Create a node structure that matches what Bland AI expects
          return {
            id: node.id,
            type: node.data.nodeType,
            data: {
              name: node.data.label,
              text: node.data.tooltip || node.data.text || '',
              prompt: node.data.promptPreview || node.data.prompt || '',
              isStart: node.data.isStart || false,
              isGlobalConfig: node.data.isGlobalConfig || false
            },
            position: node.position
          };
        }),
        edges: edges.map(edge => {
          return {
            id: edge.id,
            source: edge.source,
            target: edge.target,
            label: edge.label || '',
            data: {
              label: edge.label || ''
            }
          };
        })
      };
      
      // Extract global config node and add it to the root level if it exists
      const globalConfigNode = nodes.find(node => node.data.isGlobalConfig || node.id === 'global-config-node');
      if (globalConfigNode) {
        pathwayData.globalConfig = {
          globalPrompt: globalConfigNode.data.globalPrompt || '',
          ...globalConfigNode.data
        };
      }
      
      console.log("Saving pathway data:", pathwayData);
      
      // Update the user_settings table with the new pathway data
      const { data, error: updateError } = await supabase
        .from('user_settings')
        .update({
          pathway_data: pathwayData,
          updated_at: new Date().toISOString()
        })
        .eq('user_id', userId)
        .select();
      
      if (updateError) {
        throw new Error(`Failed to update pathway data: ${updateError.message}`);
      }
      
      // Send to Bland AI (optional enhancement, could be implemented in a separate function)
      // For now we'll just save to our database
      
      toast.success("Pathway changes saved successfully");
      setIsEditing(false);
      setEditMode(null);
    } catch (err) {
      console.error("Error saving pathway:", err);
      toast.error(err instanceof Error ? err.message : "Unknown error occurred");
    } finally {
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
      
      // First check if we have cached pathway data
      const { data: settingsData, error: settingsError } = await supabase
        .from('user_settings')
        .select('pathway_data')
        .eq('user_id', userId)
        .single();
      
      if (settingsError && settingsError.code !== 'PGRST116') { // PGRST116 is "not found" error
        console.error("Error fetching user settings:", settingsError);
      }
      
      // If we have valid cached pathway data, use it
      if (settingsData?.pathway_data) {
        console.log("Using cached pathway data from user_settings");
        
        const pathwayData = settingsData.pathway_data;
        console.log("Pathway data from cache:", pathwayData);
        
        setDebugInfo(pathwayData);
        
        const flowData = processPathwayData(pathwayData);
        setNodes(flowData.nodes);
        setEdges(flowData.edges);
        
        setLoading(false);
        return;
      }
      
      // If no cached data, call the edge function
      console.log("No cached pathway data found, calling edge function");
      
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
      console.log("Global config present in received data:", data.globalConfig ? "Yes (at root)" : "No");
      
      // Check for globalConfig in nodes
      const globalConfigNode = data.nodes?.find((node: any) => 
        node.globalConfig || (node.data && node.data.globalConfig)
      );
      if (globalConfigNode) {
        console.log("Found globalConfig in node:", globalConfigNode.id);
      }
      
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

  // Toggle editing mode
  const toggleEditing = () => {
    if (isEditing) {
      // Exiting edit mode
      setIsEditing(false);
      setEditMode(null);
    } else {
      // Entering edit mode
      setIsEditing(true);
      setEditMode('nodes'); // Default to nodes editing mode
    }
  };
  
  // Switch between node and edge editing modes
  const switchEditMode = (mode: 'nodes' | 'edges') => {
    setEditMode(mode);
  };

  // Fetch pathway data when component mounts
  useEffect(() => {
    if (pathwayId && userId) {
      fetchPathway();
    }
  }, [fetchPathway, pathwayId, userId]);

  return (
    <div className="h-[500px] w-full border border-gray-200 rounded-md relative">
      <PathwayLoadingState 
        loading={loading}
        error={error}
        debugInfo={debugInfo}
        onRetry={fetchPathway}
      />
      
      {!loading && !error && (
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={isEditing ? onConnect : undefined}
          onNodeClick={onNodeClick}
          nodeTypes={nodeTypes}
          connectionLineType={ConnectionLineType.SmoothStep}
          fitView
          attributionPosition="bottom-right"
          nodesDraggable={isEditing}
          nodesConnectable={isEditing && editMode === 'edges'}
          elementsSelectable={true}
        >
          <Background />
          <Controls />
          
          {/* Edit Controls Panel */}
          <Panel position="top-left" className="bg-white p-2 rounded shadow flex gap-2 flex-wrap">
            <Button 
              variant={isEditing ? "destructive" : "default"} 
              size="sm" 
              onClick={toggleEditing}
              className="flex items-center gap-1"
            >
              {isEditing ? <X size={16} /> : <Edit2 size={16} />}
              {isEditing ? "Exit Edit Mode" : "Edit Pathway"}
            </Button>
            
            {isEditing && (
              <>
                <Button 
                  variant="default" 
                  size="sm" 
                  onClick={() => switchEditMode('nodes')}
                  className={`flex items-center gap-1 ${editMode === 'nodes' ? "bg-blue-600" : ""}`}
                >
                  Edit Nodes
                </Button>
                <Button 
                  variant="default" 
                  size="sm" 
                  onClick={() => switchEditMode('edges')}
                  className={`flex items-center gap-1 ${editMode === 'edges' ? "bg-blue-600" : ""}`}
                >
                  Connect Nodes
                </Button>
                {editMode === 'nodes' && (
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={addNewNode}
                    className="flex items-center gap-1"
                  >
                    <Plus size={16} />
                    Add Node
                  </Button>
                )}
                <Button 
                  variant="success" 
                  size="sm" 
                  onClick={saveChanges}
                  disabled={isSaving}
                  className="flex items-center gap-1 bg-green-600 hover:bg-green-700 text-white"
                >
                  <Save size={16} />
                  {isSaving ? "Saving..." : "Save Changes"}
                </Button>
              </>
            )}
          </Panel>
          
          <NodeDetailPanel 
            selectedNode={selectedNode} 
            onClose={() => setSelectedNode(null)} 
          />
          
          {/* Node Editor Dialog */}
          {showNodeEditor && selectedNode && (
            <NodeEditorDialog
              node={selectedNode}
              onClose={() => setShowNodeEditor(false)}
              onUpdate={handleUpdateNode}
            />
          )}
        </ReactFlow>
      )}
    </div>
  );
}
