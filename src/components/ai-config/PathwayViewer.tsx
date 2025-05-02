
import { useCallback, useEffect, useState } from 'react';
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
} from 'reactflow';
import 'reactflow/dist/style.css';
import { Loader } from 'lucide-react';  // Using Lucide's Loader icon instead of Spinner
import { supabase } from "@/integrations/supabase/client";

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

export default function PathwayViewer({ pathwayId, userId }: PathwayViewerProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);

  const onConnect = useCallback((params: any) => {
    setEdges((eds) => addEdge(params, eds));
  }, [setEdges]);

  const fetchPathway = useCallback(async () => {
    if (!pathwayId || !userId) {
      setError("Missing pathway ID or user ID");
      return;
    }
    
    setLoading(true);
    setError(null);
    
    try {
      // Use the Supabase client to invoke the edge function
      const { data, error: invokeError } = await supabase.functions.invoke('get-bland-pathway', {
        body: {
          pathwayId,
          userId
        },
      });
      
      if (invokeError) {
        throw new Error(`Failed to fetch pathway: ${invokeError.message}`);
      }
      
      if (!data) {
        throw new Error("No data returned from edge function");
      }
      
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

      // Determine node type and style based on Bland AI node type
      let nodeType = 'default';
      let style: React.CSSProperties = {};
      
      if (node.type === 'Vector DB Knowledge Base') {
        nodeType = 'special';
        style = { 
          background: 'rgb(220, 238, 255)',
          borderColor: '#3182CE', 
          color: '#2C5282',
          borderWidth: '2px'
        };
      } else if (node.type === 'End Call') {
        nodeType = 'output';
        style = { 
          background: 'rgb(254, 215, 215)',
          borderColor: '#E53E3E', 
          color: '#822727',
          borderWidth: '2px'
        };
      } else if (node.data.isStart) {
        nodeType = 'input';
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

      return {
        id: node.id,
        position,
        data: { 
          label,
          tooltip: node.data.text || node.data.prompt || '',
          nodeType: node.type,
        },
        type: nodeType,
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
    <div className="h-[400px] w-full border border-gray-200 rounded-md">
      {loading ? (
        <div className="flex h-full w-full items-center justify-center">
          <Loader className="h-8 w-8 animate-spin text-blue-500" />
          <span className="ml-2 text-sm text-slate-600">Loading pathway...</span>
        </div>
      ) : error ? (
        <div className="flex h-full w-full items-center justify-center flex-col p-4">
          <p className="text-red-500 text-sm">{error}</p>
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
          connectionLineType={ConnectionLineType.SmoothStep}
          fitView
          attributionPosition="bottom-right"
        >
          <Background />
          <Controls />
        </ReactFlow>
      )}
    </div>
  );
}
