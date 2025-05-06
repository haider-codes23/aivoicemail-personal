
import { useState, useCallback, useEffect } from 'react';
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { processPathwayData } from '../utils/pathwayUtils';
import { UsePathwayFlowProps } from './types';

export function usePathwayData({ pathwayId, userId }: UsePathwayFlowProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [debugInfo, setDebugInfo] = useState<any>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  // Toggle expand/minimize view
  const toggleExpandView = useCallback(() => {
    setIsExpanded(prev => !prev);
  }, []);

  // Save changes to the database and update Bland AI
  const savePathwayChanges = useCallback(async (nodes: any[], edges: any[]) => {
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
          const originalNode = debugInfo?.nodes?.find((n: any) => n.id === node.id);
          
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
  }, [pathwayId, userId, debugInfo]);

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
      return processPathwayData(data);
      
    } catch (err) {
      console.error("Error fetching pathway:", err);
      setError(err instanceof Error ? err.message : "Unknown error occurred");
      return null;
    } finally {
      setLoading(false);
    }
  }, [pathwayId, userId]);

  return {
    loading,
    error,
    debugInfo,
    setDebugInfo,
    isSaving,
    isExpanded,
    toggleExpandView,
    savePathwayChanges,
    fetchPathway
  };
}
