
import React from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Globe, Play, Info, Pencil, Trash2, FileText, MessageSquare } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { NodeData } from './utils/pathwayUtils';

interface NodeDetailPanelProps {
  selectedNode: NodeData | null;
  onClose: () => void;
  onEdit: () => void;
  onDelete?: () => void;
  onGlobalChange?: (isGlobal: boolean) => void;
  onGlobalLabelChange?: (globalLabel: string) => void;
  onNameChange?: (name: string) => void;
  onTextChange?: (text: string) => void;
  onPromptChange?: (prompt: string) => void;
}

const NodeDetailPanel: React.FC<NodeDetailPanelProps> = ({
  selectedNode,
  onClose,
  onEdit,
  onDelete
}) => {
  if (!selectedNode) return null;

  const nodeType = selectedNode.type || 'Default';
  const isGlobal = selectedNode.data?.isGlobal || false;
  const globalLabel = selectedNode.data?.globalLabel || '';
  const isStart = nodeType === 'Start';
  
  // Determine which content type this node is using
  const hasText = !!selectedNode.data?.text;
  const hasPrompt = !!selectedNode.data?.prompt;
  const contentType = hasPrompt ? 'prompt' : 'text';

  return (
    <div className="absolute top-0 right-0 p-4 w-[300px] z-10 max-h-[90vh]">
      <Card className="bg-white shadow-lg flex flex-col h-full max-h-[calc(90vh-32px)]">
        <div className="p-4 bg-slate-50 border-b flex justify-between items-center flex-shrink-0">
          <div className="font-semibold text-slate-700 flex items-center gap-1">
            <Info className="h-4 w-4" />
            Node Details
          </div>
          <Button variant="ghost" size="sm" onClick={onClose}>
            ✕
          </Button>
        </div>
        
        <ScrollArea className="flex-1 overflow-auto">
          <CardContent className="p-4">
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-medium text-slate-800">{selectedNode.data?.name || 'Unnamed Node'}</h3>
                  <div className="flex items-center gap-1">
                    {isStart && (
                      <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-200">
                        <Play className="mr-1 h-3 w-3" />
                        Start
                      </Badge>
                    )}
                    {nodeType === 'End Call' && (
                      <Badge className="bg-amber-100 text-amber-800 hover:bg-amber-200">
                        End Call
                      </Badge>
                    )}
                    {isGlobal && (
                      <Badge className="bg-green-100 text-green-800 hover:bg-green-200">
                        <Globe className="mr-1 h-3 w-3" />
                        Global
                      </Badge>
                    )}
                  </div>
                </div>
                
                <div className="text-xs text-slate-500 mb-2">Type: {nodeType}</div>
                
                {isGlobal && globalLabel && (
                  <div className="text-xs text-green-600 mb-2">Global Reference: {globalLabel}</div>
                )}
                
                {/* Display content type badge */}
                {(hasText || hasPrompt) && nodeType !== 'End Call' && (
                  <Badge variant="outline" className={contentType === 'text' ? 'bg-blue-50 text-blue-700' : 'bg-purple-50 text-purple-700'}>
                    {contentType === 'text' ? (
                      <>
                        <FileText className="h-3 w-3 mr-1" />
                        Text Content
                      </>
                    ) : (
                      <>
                        <MessageSquare className="h-3 w-3 mr-1" />
                        AI Prompt
                      </>
                    )}
                  </Badge>
                )}
              </div>
              
              <Separator className="my-3" />
              
              {hasText && (
                <div className="space-y-2">
                  <div className="text-sm font-medium text-slate-700 flex items-center">
                    <FileText className="h-4 w-4 mr-1 text-blue-500" />
                    Text Content
                  </div>
                  <div className="text-sm p-2 bg-slate-50 rounded border border-slate-200">
                    {selectedNode.data.text}
                  </div>
                </div>
              )}
              
              {hasPrompt && (
                <div className="space-y-2">
                  <div className="text-sm font-medium text-slate-700 flex items-center">
                    <MessageSquare className="h-4 w-4 mr-1 text-purple-500" />
                    AI Prompt
                  </div>
                  <div className="text-xs p-2 font-mono bg-slate-50 rounded border border-slate-200 whitespace-pre-wrap">
                    {selectedNode.data.prompt}
                  </div>
                </div>
              )}
              
              {nodeType === 'End Call' && (
                <div className="p-2 bg-amber-50 border border-amber-100 rounded">
                  <p className="text-xs text-amber-700">
                    End Call nodes don't require content. The AI will politely end the conversation when this node is reached.
                  </p>
                </div>
              )}

              <div className="flex justify-end space-x-2 pt-4">
                {onDelete && (
                  <Button variant="outline" size="sm" onClick={onDelete} className="text-red-500 hover:text-red-700 hover:bg-red-50">
                    <Trash2 className="h-4 w-4 mr-1" />
                    Delete
                  </Button>
                )}
                <Button variant="default" size="sm" onClick={onEdit}>
                  <Pencil className="h-4 w-4 mr-1" />
                  Edit Node
                </Button>
              </div>
            </div>
          </CardContent>
        </ScrollArea>
      </Card>
    </div>
  );
};

export default NodeDetailPanel;
