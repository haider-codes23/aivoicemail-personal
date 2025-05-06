
import { memo } from 'react';
import { Handle, Position } from 'reactflow';
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card";
import { Info, Settings, Globe, Play } from "lucide-react";

interface CustomNodeProps {
  data: {
    label: string;
    nodeType: string;
    tooltip?: string;
    promptPreview?: string;
    text?: string; // Add text property for start node preview
    isStart?: boolean;
    isGlobalConfig?: boolean;
    isGlobal?: boolean;
    globalLabel?: string;
  };
  selected: boolean;
}

const CustomNode = ({ data, selected }: CustomNodeProps) => {
  const isInput = data.isStart;
  const isOutput = data.nodeType === 'End Call';
  const isSpecial = data.nodeType === 'Vector DB Knowledge Base';
  const isGlobalConfig = data.isGlobalConfig || data.nodeType === 'Global Config';
  const isGlobal = data.isGlobal || false;
  
  return (
    <div className={`p-3 rounded-lg border-2 ${selected ? 'shadow-lg border-purple-400' : 'shadow border-slate-200'} 
      flex flex-col gap-2 min-w-[200px] max-w-[300px] 
      ${isGlobal ? 'border-green-500' : ''} 
      ${isInput ? 'bg-white' : ''}
      ${selected ? 'ring-2 ring-purple-200' : ''}
      transition-shadow duration-200`}>
      <div className="flex items-center justify-between w-full">
        <div className="font-medium text-sm flex items-center">
          {isInput && (
            <span className="mr-2 border border-blue-300 bg-blue-50 p-1 rounded">
              <Play className="h-3 w-3 text-blue-600" />
            </span>
          )}
          {isGlobal && <Globe className="mr-1 h-3 w-3 text-green-500" />}
          <span className={`${selected ? 'text-purple-900' : 'text-slate-700'}`}>{data.label}</span>
          {data.globalLabel && isGlobal && (
            <span className="ml-1 text-xs text-green-600">({data.globalLabel})</span>
          )}
        </div>
        <div className="flex items-center">
          {data.nodeType && (
            <div className={`text-xs py-1 px-2 rounded ${selected ? 'text-purple-500' : 'text-slate-400'}`}>
              {data.nodeType}
            </div>
          )}
          {data.tooltip && (
            <HoverCard>
              <HoverCardTrigger asChild>
                <button className="ml-1 focus:outline-none">
                  <Info className={`h-4 w-4 ${selected ? 'text-purple-500' : 'text-slate-400'}`} />
                </button>
              </HoverCardTrigger>
              <HoverCardContent className="w-80 text-xs">
                <div className="space-y-2">
                  <h4 className="font-medium">Node Details</h4>
                  <div className="text-xs text-muted-foreground">
                    <p className="mb-2"><strong>Type:</strong> {data.nodeType}</p>
                    {isGlobal && <p className="mb-2"><strong>Global Node:</strong> Yes {data.globalLabel ? `(${data.globalLabel})` : ''}</p>}
                    {data.tooltip && <p className="mb-2">{data.tooltip}</p>}
                    {data.promptPreview && (
                      <div>
                        <strong>Prompt:</strong>
                        <p className="mt-1 text-xs text-slate-600 bg-slate-50 p-2 rounded border border-slate-100 max-h-24 overflow-y-auto">
                          {data.promptPreview}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </HoverCardContent>
            </HoverCard>
          )}
        </div>
      </div>
      
      {/* Show text preview for start nodes */}
      {isInput && data.text && (
        <div className="text-sm text-slate-600 mt-1 bg-white p-2 rounded-md border border-slate-100">
          {data.text.substring(0, 120)}{data.text.length > 120 ? '...' : ''}
        </div>
      )}
      
      {/* Show prompt preview for non-start nodes */}
      {!isInput && data.promptPreview && (
        <div className="text-xs text-slate-600 line-clamp-2 mt-1">
          {data.promptPreview}
        </div>
      )}
      
      {/* Input and output handles - not needed for global config */}
      {!isGlobalConfig && !isOutput && (
        <Handle 
          type="source" 
          position={Position.Bottom} 
          style={{ background: selected ? '#8B5CF6' : '#555', width: 8, height: 8 }}
          className={isInput ? "bg-blue-500" : ""}
        />
      )}
      {!isGlobalConfig && !isInput && (
        <Handle 
          type="target" 
          position={Position.Top} 
          style={{ background: selected ? '#8B5CF6' : '#555', width: 8, height: 8 }}
        />
      )}
    </div>
  );
};

export default memo(CustomNode);
