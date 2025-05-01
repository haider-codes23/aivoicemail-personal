
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { ChevronDown, ChevronUp, Phone, Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import { DatabaseCall } from "@/types/calls";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { useIsMobile } from "@/hooks/use-mobile";

interface CallRowProps {
  call: DatabaseCall;
}

function formatDuration(minutes: number): string {
  if (!minutes) return '0m';
  const wholeMinutes = Math.floor(minutes);
  const remainingSeconds = Math.round((minutes - wholeMinutes) * 60);
  if (wholeMinutes === 0) {
    return `${remainingSeconds}s`;
  } else if (remainingSeconds === 0) {
    return `${wholeMinutes}m`;
  } else {
    return `${wholeMinutes}m ${remainingSeconds}s`;
  }
}

function formatCallTime(call: DatabaseCall): string {
  // Try to get time from variables.now if it exists
  if (call.variables && call.variables.now) {
    try {
      const timestamp = new Date(call.variables.now);
      return format(timestamp, "MMM d, yyyy h:mm a");
    } catch (e) {
      console.error("Error parsing call time:", e);
    }
  }
  
  // Fallback to created_at if variables.now doesn't exist or is invalid
  try {
    const timestamp = new Date(call.created_at);
    return format(timestamp, "MMM d, yyyy h:mm a");
  } catch (e) {
    return "Unknown time";
  }
}

function CallRow({
  call
}: CallRowProps) {
  const [isOpen, setIsOpen] = useState(false);
  const callTime = formatCallTime(call);
  const isMobile = useIsMobile();
  
  return (
    <Collapsible 
      open={isOpen} 
      onOpenChange={setIsOpen}
      className="transition-all duration-200 ease-in-out"
    >
      <CollapsibleTrigger className="w-full">
        <div className="border rounded-lg p-3 md:p-4 hover:bg-slate-50 transition-colors duration-150">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 md:gap-4">
              <div className="h-8 w-8 md:h-9 md:w-9 bg-violet-50 rounded-full flex items-center justify-center flex-shrink-0">
                <Phone className="h-4 w-4 md:h-5 md:w-5 text-violet-600" />
              </div>
              <div className="text-left">
                <div className="text-xs md:text-base font-medium">{call.from_number}</div>
                <div className="flex flex-col md:flex-row md:items-center gap-0 md:gap-2">
                  <div className="text-[10px] md:text-sm text-slate-500">
                    Duration: {formatDuration(call.call_length)}
                  </div>
                  <div className="hidden md:block text-slate-400">•</div>
                  <div className="flex items-center gap-1 text-[10px] md:text-sm text-slate-500">
                    <Clock className="h-3 w-3 md:h-4 md:w-4" />
                    {callTime}
                  </div>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 md:gap-4">
              <Badge 
                className={cn(
                  "px-2 md:px-3 py-0.5 md:py-1 rounded-full text-[10px] md:text-xs font-medium", 
                  call.reservation_success 
                    ? "bg-green-100 hover:bg-green-200 text-green-800 border-green-200" 
                    : "bg-slate-100 hover:bg-slate-200 text-slate-800 border-slate-200"
                )}
              >
                {call.reservation_success ? 'Booking' : 'No Booking'}
              </Badge>
              {isOpen ? (
                <ChevronUp className="h-4 w-4 md:h-5 md:w-5 text-slate-400" /> 
              ) : (
                <ChevronDown className="h-4 w-4 md:h-5 md:w-5 text-slate-400" />
              )}
            </div>
          </div>
        </div>
      </CollapsibleTrigger>
      <CollapsibleContent>
        <div className="p-3 md:p-4 border-x border-b rounded-b-lg bg-slate-50 mt-[1px]">
          <div className="space-y-3 md:space-y-4">
            <div>
              <h4 className="text-xs md:text-sm font-medium mb-1 md:mb-2 text-slate-700">Call Summary</h4>
              <p className="text-[10px] md:text-sm text-slate-600 bg-white p-2 md:p-3 rounded-md border border-slate-100">
                {call.summary}
              </p>
            </div>
            <div>
              <h4 className="text-xs md:text-sm font-medium mb-1 md:mb-2 text-slate-700">Call Transcript</h4>
              <p className="text-[10px] md:text-sm text-slate-600 bg-white p-2 md:p-3 rounded-md border border-slate-100 max-h-[200px] overflow-y-auto">
                {call.transcript}
              </p>
            </div>
          </div>
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}

interface CallsListProps {
  calls: DatabaseCall[];
}

export function CallsList({
  calls
}: CallsListProps) {
  const isMobile = useIsMobile();
  
  return (
    <Card>
      <CardHeader className="p-4 md:p-6">
        <CardTitle className="text-base md:text-lg flex items-center gap-2">
          <Phone className="h-4 w-4 md:h-5 md:w-5 text-slate-600" />
          Recent Calls
        </CardTitle>
        <CardDescription className="text-xs md:text-sm">
          Recent calls handled by your AI assistant
        </CardDescription>
      </CardHeader>
      <CardContent className="p-4 md:p-6 pt-0">
        <div className="space-y-3 md:space-y-4">
          {calls?.length > 0 ? (
            calls.map(call => <CallRow key={call.id} call={call} />)
          ) : (
            <div className="text-center py-8 text-slate-500 text-sm">
              No calls recorded yet
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
