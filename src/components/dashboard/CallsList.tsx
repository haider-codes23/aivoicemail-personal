import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Button } from "@/components/ui/button";
import { ChevronDown, ChevronUp, Phone, MessageSquare } from "lucide-react";
import { cn } from "@/lib/utils";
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
  const [isSendingSms, setIsSendingSms] = useState(false);

  const handleSendSmsNotification = async (e: React.MouseEvent) => {
    e.stopPropagation();
    
    setIsSendingSms(true);
    try {
      // First get the user's notification preferences
      const { data: userSettings, error: settingsError } = await supabase
        .from('user_settings')
        .select('sms_notification_phone_number, enable_sms_notifications')
        .eq('user_id', call.user_id)
        .single();
        
      if (settingsError) {
        console.error('Error fetching user settings:', settingsError);
        throw new Error('Could not retrieve notification settings');
      }
      
      if (!userSettings.enable_sms_notifications) {
        toast.warning('SMS notifications are not enabled. Enable them in your Account settings.');
        return;
      }
      
      if (!userSettings.sms_notification_phone_number) {
        toast.warning('No notification phone number set. Add one in your Account settings.');
        return;
      }
      
      console.log('Calling SMS notification function with:', {
        callId: call.id,
        userId: call.user_id,
        phone: userSettings.sms_notification_phone_number,
        cheslinPhone: call.cheslin_phone_number
      });
      
      // Create a well-formed JSON payload
      const payload = {
        record: call,
        notification_phone: userSettings.sms_notification_phone_number
      };
      
      console.log('Sending payload:', JSON.stringify(payload, null, 2));
      
      // Call the edge function with the updated payload structure
      const { data, error } = await supabase.functions.invoke('sms-call-notification', {
        body: payload
      });
      
      if (error) {
        console.error('Error invoking edge function:', error);
        throw new Error(error.message || 'Error sending SMS notification');
      }
      
      console.log('SMS notification response:', data);
      
      if (data && data.success) {
        toast.success('SMS notification sent successfully');
      } else {
        throw new Error(data?.error || 'Failed to send SMS notification');
      }
    } catch (error) {
      console.error('Error sending SMS notification:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to send SMS notification');
    } finally {
      setIsSendingSms(false);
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
            <div className="pt-2 md:pt-3">
              <Button 
                variant="outline" 
                size="sm"
                className="text-[10px] md:text-xs"
                onClick={handleSendSmsNotification}
                disabled={isSendingSms}
              >
                <MessageSquare className="h-3 w-3 md:h-4 md:w-4 mr-1 md:mr-2" />
                {isSendingSms ? 'Sending...' : 'Send SMS Notification'}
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
