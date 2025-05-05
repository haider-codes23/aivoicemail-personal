
import { memo } from 'react';
import { Handle, Position } from 'reactflow';
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card";
import { Info, Settings, Globe } from "lucide-react";

interface CustomNodeProps {
  data: {
    label: string;
    nodeType: string;
    tooltip?: string;
    promptPreview?: string;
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
    <div className={`p-3 rounded-lg border-2 ${selected ? 'shadow-lg' : 'shadow'} flex flex-col gap-2 min-w-[150px] max-w-[250px] ${isGlobal ? 'border-green-500' : ''}`}>
      <div className="flex items-center justify-between">
        <div className="font-medium text-sm flex items-center">
          {isGlobal && <Globe className="mr-1 h-3 w-3 text-green-500" />}
          {data.label}
          {data.globalLabel && isGlobal && (
            <span className="ml-1 text-xs text-green-600">({data.globalLabel})</span>
          )}
        </div>
        {data.tooltip && (
          <HoverCard>
            <HoverCardTrigger asChild>
              <button className="ml-1 focus:outline-none">
                <Info className="h-4 w-4 text-slate-500" />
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
      
      <div className="flex flex-wrap gap-1">
        {data.nodeType && (
          <div className="bg-slate-100 text-xs py-1 px-2 rounded text-slate-600 self-start flex items-center">
            {isGlobalConfig && <Settings className="mr-1 h-3 w-3" />}
            {data.nodeType}
          </div>
        )}
        
        {isGlobal && (
          <div className="bg-green-100 text-xs py-1 px-2 rounded text-green-600 self-start flex items-center">
            <Globe className="mr-1 h-3 w-3" />
            Global
          </div>
        )}
      </div>
      
      {data.promptPreview && (
        <div className="text-xs text-slate-600 line-clamp-2 mt-1">
          {data.promptPreview}
        </div>
      )}
      
      {/* Input and output handles - not needed for global config */}
      {!isGlobalConfig && !isOutput && (
        <Handle 
          type="source" 
          position={Position.Bottom} 
          style={{ background: '#555', width: 8, height: 8 }}
        />
      )}
      {!isGlobalConfig && !isInput && (
        <Handle 
          type="target" 
          position={Position.Top} 
          style={{ background: '#555', width: 8, height: 8 }}
        />
      )}
    </div>
  );
};

export default memo(CustomNode);
