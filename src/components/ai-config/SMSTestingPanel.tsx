
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { MessageSquare, MessageSquareWarning, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { UserSettings } from "@/types/ai-config";

interface SMSTestingPanelProps {
  userId: string | undefined;
  userSettings: UserSettings | undefined;
}

export function SMSTestingPanel({ userId, userSettings }: SMSTestingPanelProps) {
  const [isInitializingTrigger, setIsInitializingTrigger] = useState(false);
  const [isTestingSMS, setIsTestingSMS] = useState(false);
  const [testPhoneNumber, setTestPhoneNumber] = useState("");

  const hasNecessarySettings = userId && 
    userSettings?.cheslin_phone_number && 
    (userSettings?.enable_sms_notifications || testPhoneNumber);

  const handleInitializeTrigger = async () => {
    if (!userId) {
      toast.error("You need to be logged in to set up SMS notifications");
      return;
    }
    
    try {
      setIsInitializingTrigger(true);
      
      // Call the edge function to create the HTTP extension and SMS trigger
      console.log("Initializing SMS trigger via edge function");
      const { data, error } = await supabase.functions.invoke('create-sms-notification-trigger');
      
      console.log("Trigger initialization response:", data, error);
      
      if (error) {
        throw error;
      }
      
      toast.success("SMS notification trigger set up successfully");
    } catch (error) {
      console.error("Failed to set up SMS trigger:", error);
      toast.error("Failed to set up SMS notification trigger");
    } finally {
      setIsInitializingTrigger(false);
    }
  };

  const handleTestSMS = async () => {
    if (!userId) {
      toast.error("You need to be logged in to test SMS notifications");
      return;
    }
    
    try {
      setIsTestingSMS(true);
      
      // Call the edge function to test SMS notifications
      const phoneToUse = testPhoneNumber || userSettings?.sms_notification_phone_number;
      
      if (!phoneToUse && !testPhoneNumber) {
        toast.error("Please enter a phone number for testing or enable SMS notifications in your settings");
        return;
      }
      
      console.log(`Testing SMS notification for user ${userId} to phone ${phoneToUse}`);
      
      const { data, error } = await supabase.functions.invoke('test-sms-notification', {
        body: { 
          userId: userId,
          phoneNumber: testPhoneNumber || undefined
        }
      });
      
      console.log("SMS test response:", data, error);
      
      if (error) {
        throw error;
      }
      
      if (!data?.success) {
        throw new Error(data?.error || "Failed to send test SMS notification");
      }
      
      toast.success("Test SMS notification sent successfully");
    } catch (error) {
      console.error("Failed to test SMS notification:", error);
      toast.error(error instanceof Error ? error.message : "Failed to test SMS notification");
    } finally {
      setIsTestingSMS(false);
    }
  };

  return (
    <Card className="bg-amber-50 border-amber-200">
      <CardHeader className="pb-2">
        <CardTitle className="text-base flex items-center gap-2 text-amber-800">
          <MessageSquareWarning className="h-5 w-5" />
          SMS Notification Testing
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="text-sm text-amber-700">
          This panel is for testing SMS notifications. Use the buttons below to set up the database trigger 
          and test sending SMS notifications.
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Button
            variant="outline"
            className="border-amber-400 hover:bg-amber-200"
            onClick={handleInitializeTrigger}
            disabled={isInitializingTrigger}
          >
            {isInitializingTrigger ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Setting up...
              </>
            ) : (
              <>
                <MessageSquare className="mr-2 h-4 w-4" />
                Setup SMS Trigger
              </>
            )}
          </Button>
          
          <div className="flex gap-2">
            <Input
              placeholder="Test phone number (optional)"
              value={testPhoneNumber}
              onChange={(e) => setTestPhoneNumber(e.target.value)}
              className="border-amber-300 bg-white"
            />
            <Button
              variant="outline"
              className="border-amber-400 hover:bg-amber-200 whitespace-nowrap"
              onClick={handleTestSMS}
              disabled={isTestingSMS || !hasNecessarySettings}
            >
              {isTestingSMS ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Sending...
                </>
              ) : (
                <>
                  <MessageSquare className="mr-2 h-4 w-4" />
                  Test SMS
                </>
              )}
            </Button>
          </div>
        </div>
        
        {!hasNecessarySettings && (
          <div className="text-xs text-amber-700">
            You need to set up a Cheslin phone number and enable SMS notifications (or provide a test number) first.
          </div>
        )}
      </CardContent>
    </Card>
  );
}
