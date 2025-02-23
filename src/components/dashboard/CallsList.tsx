
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { ChevronDown, ChevronUp, Phone } from "lucide-react";
import { cn } from "@/lib/utils";

interface Call {
  id: string;
  from_number: string;
  call_length: number;
  created_at: string;
  transcript: string;
  summary: string;
  reservation_success: boolean;
}

interface CallRowProps {
  call: Call;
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

function CallRow({ call }: CallRowProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <CollapsibleTrigger className="w-full">
        <div className="border rounded-lg p-2 md:p-4 hover:bg-slate-50">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 md:gap-4">
              <Phone className="h-4 w-4 md:h-5 md:w-5 text-slate-600" />
              <div className="text-left">
                <div className="text-xs md:text-base font-medium">{call.from_number}</div>
                <div className="text-[10px] md:text-sm text-slate-500">
                  Duration: {formatDuration(call.call_length)}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 md:gap-4">
              <span className={cn("px-1.5 md:px-2 py-0.5 md:py-1 rounded-full text-[10px] md:text-sm", 
                call.reservation_success ? "bg-green-100 text-green-800" : "bg-slate-100 text-slate-800")}>
                {call.reservation_success ? 'Booking' : 'No Booking'}
              </span>
              {isOpen ? 
                <ChevronUp className="h-4 w-4 md:h-5 md:w-5" /> : 
                <ChevronDown className="h-4 w-4 md:h-5 md:w-5" />
              }
            </div>
          </div>
        </div>
      </CollapsibleTrigger>
      <CollapsibleContent>
        <div className="p-2 md:p-4 border-x border-b rounded-b-lg bg-slate-50">
          <div className="space-y-3 md:space-y-4">
            <div>
              <h4 className="text-xs md:text-base font-medium mb-1 md:mb-2">Call Summary</h4>
              <p className="text-[10px] md:text-sm text-slate-600">{call.summary}</p>
            </div>
            <div>
              <h4 className="text-xs md:text-base font-medium mb-1 md:mb-2">Call Transcript</h4>
              <p className="text-[10px] md:text-sm text-slate-600">{call.transcript}</p>
            </div>
          </div>
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}

interface CallsListProps {
  calls: Call[];
}

export function CallsList({ calls }: CallsListProps) {
  return (
    <Card>
      <CardHeader className="p-3 md:p-6">
        <CardTitle className="text-base md:text-xl">Recent Calls</CardTitle>
        <CardDescription className="text-xs md:text-sm">
          Your latest AI phone call interactions
        </CardDescription>
      </CardHeader>
      <CardContent className="p-3 md:p-6">
        <div className="space-y-2 md:space-y-4">
          {calls?.map(call => <CallRow key={call.id} call={call} />)}
        </div>
      </CardContent>
    </Card>
  );
}
