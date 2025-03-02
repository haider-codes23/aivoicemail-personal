
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { ChevronDown, ChevronUp, Phone, LineChart } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { DatabaseCall } from "@/types/calls";
import { toast } from "sonner";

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

function CallRow({ call }: CallRowProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isReporting, setIsReporting] = useState(false);
  const [reportingResult, setReportingResult] = useState<any>(null);

  const handleTestReporting = async () => {
    try {
      setIsReporting(true);
      setReportingResult(null);
      
      const { data, error } = await supabase.functions.invoke("test-call-reporting", {
        body: { callId: call.id }
      });
      
      if (error) {
        console.error("Error testing call reporting:", error);
        toast.error("Failed to test call reporting");
        return;
      }
      
      console.log("Test call reporting response:", data);
      setReportingResult(data.result);
      
      if (data.success) {
        toast.success("Call reporting test completed successfully");
      } else if (data.result && data.result.error) {
        toast.error(`Error: ${data.result.error}`);
      } else {
        toast.info("Call reporting test completed with unknown status");
      }
    } catch (error) {
      console.error("Error testing call reporting:", error);
      toast.error("An unexpected error occurred");
    } finally {
      setIsReporting(false);
    }
  };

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
            
            {reportingResult && (
              <div className="bg-white p-2 rounded border text-[10px] md:text-xs">
                <h5 className="font-medium mb-1">Reporting Details:</h5>
                <pre className="overflow-x-auto whitespace-pre-wrap">
                  {JSON.stringify(reportingResult, null, 2)}
                </pre>
              </div>
            )}
            
            <div className="pt-2">
              <Button
                variant="outline"
                size="sm"
                className="text-[10px] md:text-xs"
                onClick={(e) => {
                  e.stopPropagation();
                  handleTestReporting();
                }}
                disabled={isReporting}
              >
                <LineChart className="h-3 w-3 md:h-4 md:w-4 mr-1 md:mr-2" />
                {isReporting ? "Testing..." : "Test Call Reporting"}
              </Button>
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
