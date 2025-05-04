
import { useCallback, useEffect, useState } from 'react';
import ReactFlow, {
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  MarkerType,
  ConnectionLineType,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { supabase } from "@/integrations/supabase/client";
import CustomNode from './CustomNode';
import NodeDetailPanel from './NodeDetailPanel';
import PathwayLoadingState from './PathwayLoadingState';
import { processPathwayData } from './utils/pathwayUtils';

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

  const onConnect = useCallback((params: any) => {
    setEdges((eds) => addEdge(params, eds));
  }, [setEdges]);
  
  // Handle node click to show detailed information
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

  // Fetch pathway data when component mounts
  useEffect(() => {
    if (pathwayId && userId) {
      fetchPathway();
    }
  }, [fetchPathway, pathwayId, userId]);

  return (
    <div className="h-[500px] w-full border border-gray-200 rounded-md">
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
          onConnect={onConnect}
          onNodeClick={onNodeClick}
          nodeTypes={nodeTypes}
          connectionLineType={ConnectionLineType.SmoothStep}
          fitView
          attributionPosition="bottom-right"
        >
          <Background />
          <Controls />
          
          <NodeDetailPanel 
            selectedNode={selectedNode} 
            onClose={() => setSelectedNode(null)} 
          />
        </ReactFlow>
      )}
    </div>
  );
}
