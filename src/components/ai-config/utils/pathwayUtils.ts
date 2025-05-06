import { Node, Edge, MarkerType } from 'reactflow';

export interface NodeData {
  id: string;
  data: {
    name: string;
    text?: string;
    prompt?: string;
    isStart?: boolean;
    isGlobal?: boolean;
    globalLabel?: string;
    globalPrompt?: string;
    globalConfig?: {
      globalPrompt?: string;
      [key: string]: any;
    };
    [key: string]: any;
  };
  type: string;
  position?: {
    x: number;
    y: number;
  };
  // Add globalConfig as a possible direct property of NodeData
  globalConfig?: {
    globalPrompt?: string;
    [key: string]: any;
  };
}

export interface EdgeData {
  id: string;
  source: string;
  target: string;
  data?: {
    label?: string;
  };
  label?: string;
}

export interface PathwayData {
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

  console.log("Processing pathway data:", data);
  
  // Check for globalConfig, either at root level or nested in a node
  let globalConfig = data.globalConfig;
  let globalConfigNode: NodeData | null = null;
  
  // If we don't have a root-level globalConfig, look for it nested in nodes
  if (!globalConfig) {
    console.log("No root-level globalConfig found, looking for it in nodes");
    
    // Find a node that contains globalConfig property directly or in data
    const nodeWithGlobalConfig = data.nodes.find(node => {
      return (node.globalConfig !== undefined) || (node.data && node.data.globalConfig !== undefined);
    });
    
    if (nodeWithGlobalConfig) {
      console.log("Found globalConfig in a node:", nodeWithGlobalConfig.id);
      
      // Extract globalConfig from the node
      globalConfig = nodeWithGlobalConfig.globalConfig || nodeWithGlobalConfig.data?.globalConfig;
      
      // Save this node so we can remove it from the nodes array
      globalConfigNode = nodeWithGlobalConfig;
    }
  }

  // Filter out nodes without positions and any node that only contains globalConfig data
  const validNodes = data.nodes.filter(node => {
    // Keep nodes with positions
    if (!node.position) return false;
    
    // Filter out the node that was identified as the globalConfig node
    if (globalConfigNode && node.id === globalConfigNode.id) {
      return false;
    }
    
    // Filter out nodes that only exist to hold globalConfig
    if ((node.globalConfig !== undefined || (node.data && node.data.globalConfig !== undefined)) && 
        Object.keys(node.data || {}).length <= 1) {
      return false;
    }
    
    return true;
  });
  
  // Add global config node if it exists
  if (globalConfig) {
    console.log("Adding global config node with data:", globalConfig);
    
    // Position at the top center of the diagram
    let xPos = 0;
    let yPos = 0;
    
    if (validNodes.length > 0) {
      // Calculate average x position of all nodes
      const totalX = validNodes.reduce((sum, node) => sum + (node.position?.x || 0), 0);
      xPos = totalX / validNodes.length;
      
      // Find the minimum y position and place global config above it
      yPos = Math.min(...validNodes.map(node => node.position?.y || 0)) - 150;
    }
    
    // Create the global config node with required properties
    const globalConfigNodeData: NodeData = {
      id: 'global-config-node',
      type: 'custom',
      data: { 
        name: 'Global Configuration',
        label: 'Global Configuration',
        nodeType: 'Global Config',
        isGlobalConfig: true,
        ...globalConfig
      },
      position: {
        x: xPos,
        y: yPos
      }
    };
    
    validNodes.push(globalConfigNodeData);
  }

  // Setup nodes with proper formatting for ReactFlow
  const flowNodes = validNodes.map(node => {
    // Get node position or use default positioning
    const position = node.position || { x: 0, y: 0 };

    // Determine node style based on Bland AI node type and global status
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
        background: '#FFFFFF',
        borderColor: '#E2E8F0', 
        color: '#1A202C',
        borderWidth: '2px'
      };
    } else if (node.type === 'Global Config' || node.data.isGlobalConfig) {
      style = { 
        background: 'rgb(254, 240, 138)',
        borderColor: '#D97706', 
        color: '#92400E',
        borderWidth: '2px'
      };
    } else if (node.data.isGlobal) {
      // Special style for global nodes
      style = { 
        borderColor: '#10B981', 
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
        nodeType: node.data.isGlobalConfig ? 'Global Config' : node.type,
        tooltip: node.data.text || node.data.prompt || node.data.globalPrompt || '',
        promptPreview,
        text: node.data.text, // Pass the full text for Start node display
        isStart: node.data.isStart,
        isGlobalConfig: node.data.isGlobalConfig || node.type === 'Global Config',
        isGlobal: node.data.isGlobal || false,
        globalLabel: node.data.globalLabel || '',
      },
      type: 'custom',
      style,
    };
  });

  // Setup edges with enhanced label handling
  const flowEdges = data.edges.map(edge => {
    // Find label either in edge.data.label, edge.label, or from other sources
    // Use more thorough approach to extract label from different possible locations
    let label = '';
    
    if (typeof edge.label === 'string') {
      label = edge.label;
    } else if (edge.data && typeof edge.data.label === 'string') {
      label = edge.data.label;
    }
    
    console.log(`Processing edge ${edge.id}: ${edge.source} -> ${edge.target} with label: ${label}`);
    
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

  console.log("Flow nodes created:", flowNodes.length);
  console.log("Flow edges created:", flowEdges.length);
  console.log("Global config node present:", flowNodes.find(node => node.data.isGlobalConfig) ? "Yes" : "No");
  console.log("Global nodes present:", flowNodes.filter(node => node.data.isGlobal).length);

  return { nodes: flowNodes, edges: flowEdges };
};
