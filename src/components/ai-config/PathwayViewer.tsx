
import { useCallback, useEffect, useState, useMemo } from 'react';
import ReactFlow, {
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  Node,
  Edge,
  MarkerType,
  ConnectionLineType,
  Position,
  Panel,
  NodeProps,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { Loader } from 'lucide-react';
import { supabase } from "@/integrations/supabase/client";
import CustomNode from './CustomNode';
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";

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

interface EdgeData {
  id: string;
  source: string;
  target: string;
  data?: {
    label?: string;
  };
  label?: string;
}

interface PathwayData {
  nodes: NodeData[];
  edges: EdgeData[];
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
  const onNodeClick = useCallback((event: React.MouseEvent, node: Node) => {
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
      setDebugInfo(data);
      processPathwayData(data);
    } catch (err) {
      console.error("Error fetching pathway:", err);
      setError(err instanceof Error ? err.message : "Unknown error occurred");
    } finally {
      setLoading(false);
    }
  }, [pathwayId, userId]);

  const processPathwayData = useCallback((data: PathwayData) => {
    if (!data.nodes || !data.edges) {
      setError("Invalid pathway data format");
      return;
    }

    // Filter out nodes without positions
    const validNodes = data.nodes.filter(node => node.position);

    // Setup nodes with proper formatting for ReactFlow
    const flowNodes = validNodes.map(node => {
      // Get node position or use default positioning
      const position = node.position || { x: 0, y: 0 };

      // Determine node style based on Bland AI node type
      let style: React.CSSProperties = {};
      
      if (node.type === 'Vector DB Knowledge Base') {
        style = { 
          background: 'rgb(220, 238, 255)',
          borderColor: '#3182CE', 
          color: '#2C5282',
          borderWidth: '2px'
        };
      } else if (node.type === 'End Call') {
        style = { 
          background: 'rgb(254, 215, 215)',
          borderColor: '#E53E3E', 
          color: '#822727',
          borderWidth: '2px'
        };
      } else if (node.data.isStart) {
        style = { 
          background: 'rgb(198, 246, 213)',
          borderColor: '#38A169', 
          color: '#276749',
          borderWidth: '2px'
        };
      }

      // Create displayed label based on available data
      const label = node.data.name || 
                    (node.data.text && node.data.text.substring(0, 30) + '...') || 
                    'Node';
                    
      // Get prompt preview if available
      const promptPreview = node.data.prompt ? 
                          node.data.prompt.substring(0, 100) + (node.data.prompt.length > 100 ? '...' : '') :
                          undefined;

      return {
        id: node.id,
        position,
        data: { 
          label,
          nodeType: node.type,
          tooltip: node.data.text || node.data.prompt || '',
          promptPreview,
          isStart: node.data.isStart
        },
        type: 'custom',
        style,
      };
    });

    // Setup edges
    const flowEdges = data.edges.map(edge => {
      // Find label either in edge.data.label or edge.label
      const label = edge.data?.label || edge.label || '';
      
      return {
        id: edge.id,
        source: edge.source,
        target: edge.target,
        label: label && label.length > 15 ? label.substring(0, 15) + '...' : label,
        type: 'smoothstep',
        animated: true,
        style: { stroke: '#888' },
        markerEnd: {
          type: MarkerType.ArrowClosed,
        },
      };
    });

    setNodes(flowNodes);
    setEdges(flowEdges);
  }, [setNodes, setEdges]);

  // Fetch pathway data when component mounts
  useEffect(() => {
    if (pathwayId && userId) {
      fetchPathway();
    }
  }, [fetchPathway, pathwayId, userId]);

  return (
    <div className="h-[500px] w-full border border-gray-200 rounded-md">
      {loading ? (
        <div className="flex h-full w-full items-center justify-center">
          <Loader className="h-8 w-8 animate-spin text-blue-500" />
          <span className="ml-2 text-sm text-slate-600">Loading pathway...</span>
        </div>
      ) : error ? (
        <div className="flex h-full w-full items-center justify-center flex-col p-4">
          <p className="text-red-500 text-sm">{error}</p>
          {debugInfo && (
            <div className="mt-2 p-2 bg-gray-50 rounded text-xs text-left max-h-40 overflow-auto w-full">
              <p className="font-semibold">Debug Info:</p>
              {debugInfo.error && <p className="text-red-500">Error: {debugInfo.error}</p>}
              {debugInfo.details && <p>Details: {debugInfo.details}</p>}
            </div>
          )}
          <button 
            onClick={fetchPathway} 
            className="mt-4 px-3 py-1 bg-slate-100 hover:bg-slate-200 rounded-md text-sm"
          >
            Retry
          </button>
        </div>
      ) : (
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
          
          {selectedNode && (
            <Panel position="top-right" className="bg-white rounded-md shadow-md p-4 max-w-sm border border-gray-100">
              <div className="space-y-3">
                <div className="flex justify-between items-start">
                  <h3 className="font-medium">{selectedNode.data.name || 'Node Details'}</h3>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="h-6 w-6 p-0" 
                    onClick={() => setSelectedNode(null)}
                  >
                    <span className="sr-only">Close</span>
                    ✕
                  </Button>
                </div>
                
                <div className="text-sm">
                  <p className="text-slate-500 mb-1">Type: <span className="text-slate-700">{selectedNode.type}</span></p>
                  
                  {selectedNode.data.isStart && (
                    <div className="bg-emerald-100 text-emerald-800 text-xs px-2 py-1 rounded inline-block mb-2">
                      Start Node
                    </div>
                  )}
                  
                  {selectedNode.data.text && (
                    <div className="mb-2">
                      <p className="text-slate-500 mb-1">Text:</p>
                      <p className="text-sm bg-slate-50 p-2 rounded border border-slate-100">{selectedNode.data.text}</p>
                    </div>
                  )}
                  
                  {selectedNode.data.prompt && (
                    <div className="mb-2">
                      <p className="text-slate-500 mb-1">Prompt:</p>
                      <p className="text-sm bg-slate-50 p-2 rounded border border-slate-100 max-h-32 overflow-y-auto">
                        {selectedNode.data.prompt}
                      </p>
                    </div>
                  )}
                  
                  {selectedNode.data.modelOptions && (
                    <div className="mb-2">
                      <p className="text-slate-500 mb-1">Model Options:</p>
                      <div className="grid grid-cols-2 gap-1 text-xs bg-slate-50 p-2 rounded border border-slate-100">
                        {Object.entries(selectedNode.data.modelOptions).map(([key, value]) => (
                          <div key={key}>
                            <span className="font-medium">{key}:</span> {String(value)}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </Panel>
          )}
        </ReactFlow>
      )}
    </div>
  );
}
