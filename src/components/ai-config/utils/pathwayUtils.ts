
import { Node, Edge, MarkerType } from 'reactflow';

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
  globalConfig?: {
    globalPrompt?: string;
    [key: string]: any;
  };
}

/**
 * Processes raw pathway data into the format required by ReactFlow
 */
export const processPathwayData = (data: PathwayData): { nodes: Node[], edges: Edge[] } => {
  if (!data.nodes || !data.edges) {
    throw new Error("Invalid pathway data format");
  }

  // Filter out nodes without positions
  const validNodes = data.nodes.filter(node => node.position);
  
  // Add global config node if it exists
  if (data.globalConfig) {
    const globalConfigNode = {
      id: 'global-config-node',
      type: 'Global Config',
      data: {
        name: 'Global Configuration',
        ...data.globalConfig
      },
      position: {
        // Position at the top center of the diagram
        x: Math.max(...validNodes.map(node => node.position?.x || 0)) / 2,
        y: Math.min(...validNodes.map(node => node.position?.y || 0)) - 150
      }
    };
    
    validNodes.push(globalConfigNode);
  }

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
    } else if (node.type === 'Global Config') {
      style = { 
        background: 'rgb(254, 240, 138)',
        borderColor: '#D97706', 
        color: '#92400E',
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
                        node.data.globalPrompt ? 
                        node.data.globalPrompt.substring(0, 100) + (node.data.globalPrompt.length > 100 ? '...' : '') :
                        undefined;

    return {
      id: node.id,
      position,
      data: { 
        label,
        nodeType: node.type,
        tooltip: node.data.text || node.data.prompt || node.data.globalPrompt || '',
        promptPreview,
        isStart: node.data.isStart,
        isGlobalConfig: node.type === 'Global Config'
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

  return { nodes: flowNodes, edges: flowEdges };
};
