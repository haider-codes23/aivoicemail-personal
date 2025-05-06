
import { Node, Edge, Connection } from 'reactflow';
import { NodeData } from '../utils/pathwayUtils';

export interface UsePathwayFlowProps {
  pathwayId: string | null;
  userId: string;
}

export interface NodeFormData {
  name: string;
  text?: string;
  prompt?: string;
  type: string;
  isGlobal: boolean;
  globalLabel: string;
}
