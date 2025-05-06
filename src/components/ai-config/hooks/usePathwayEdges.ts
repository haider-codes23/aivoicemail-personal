import { useState, useCallback } from 'react';
import { Edge, EdgeChange, Connection, MarkerType } from 'reactflow';

export function usePathwayEdges(
  edges: Edge[],
  setEdges: (edges: Edge[] | ((eds: Edge[]) => Edge[])) => void,
  onEdgesChange: (changes: EdgeChange[]) => void,
  debugInfo: any,
  setDebugInfo: (debugInfo: any) => void
) {
  const [selectedEdge, setSelectedEdge] = useState<Edge | null>(null);

  // Define the onConnect function
  const onConnect = useCallback((params: Connection) => {
    console.log("Connection created:", params);
    setEdges((eds) => {
      const newEdge = {
        ...params,
        id: `reactflow__edge-${params.source}-${params.target}`,
        type: 'smoothstep',
        animated: true,
        style: { stroke: '#888' },
        markerEnd: {
          type: MarkerType.ArrowClosed,
        },
        label: 'New connection'
      };
      return [...eds, newEdge];
    });
  }, [setEdges]);

  // Handle edge click to show detailed information
  const onEdgeClick = useCallback((event: React.MouseEvent, edge: Edge) => {
    console.log("Edge clicked:", edge);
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
  }, [setEdges, debugInfo, selectedEdge, setDebugInfo]);

  // Close edge detail panel
  const handleCloseEdgeDetail = useCallback(() => {
    setSelectedEdge(null);
  }, []);

  // Edit edge (placeholder for future functionality)
  const handleEditEdge = useCallback(() => {
    console.log("Edit edge:", selectedEdge);
    // The current implementation already allows editing via the panel
  }, [selectedEdge]);

  return {
    selectedEdge,
    setSelectedEdge,
    onConnect,
    onEdgeClick,
    handleEdgeLabelChange,
    handleDeleteEdge,
    handleCloseEdgeDetail,
    handleEditEdge
  };
}

// Import toast at the top of the file
import { toast } from "sonner";
