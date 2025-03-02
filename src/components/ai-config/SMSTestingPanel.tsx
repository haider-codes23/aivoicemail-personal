
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Wrench, Bell } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

interface SMSTestingPanelProps {
  userId: string | undefined;
  userSettings: any;
}

export function SMSTestingPanel({ userId, userSettings }: SMSTestingPanelProps) {
  const [isTestingTrigger, setIsTestingTrigger] = useState(false);
  const [isTestingSms, setIsTestingSms] = useState(false);

  const handleTestTrigger = async () => {
    try {
      setIsTestingTrigger(true);
      const { data, error } = await supabase.functions.invoke('create-sms-notification-trigger', {
        body: {}
      });
      
      if (error) {
        console.error('Error calling create-sms-notification-trigger:', error);
        toast.error(`Error: ${error.message || 'Failed to create SMS notification trigger'}`);
        return;
      }
      
      console.log('Trigger setup result:', data);
      toast.success('SMS notification trigger created successfully');
    } catch (error) {
      console.error('Error:', error);
      toast.error('An unexpected error occurred');
    } finally {
      setIsTestingTrigger(false);
    }
  };
  
  const handleTestSms = async () => {
    try {
      setIsTestingSms(true);
      
      if (!userSettings?.sms_notification_phone_number || !userSettings?.enable_sms_notifications) {
        toast.warning('SMS notifications are not configured. Please enable them and add a phone number first.');
        return;
      }
      
      const mockCall = {
        id: 'test-call-id-' + Date.now(),
        user_id: userId,
        from_number: '+447830374310',
        cheslin_phone_number: '+447830374310',
        call_length: 2.5,
        transcript: 'This is a test transcript for SMS notification testing.',
        summary: 'Test summary: Caller requested information about services.',
        reservation_success: false,
        created_at: new Date().toISOString()
      };
      
      const { data, error } = await supabase.functions.invoke('test-sms-notification', {
        body: {
          record: mockCall,
          user_id: userId,
          notification_phone: userSettings?.sms_notification_phone_number
        }
      });
      
      if (error) {
        console.error('Error calling test-sms-notification:', error);
        toast.error(`Error: ${error.message || 'Failed to test SMS notification'}`);
        return;
      }
      
      console.log('SMS test result:', data);
      toast.success('SMS test notification sent successfully');
    } catch (error) {
      console.error('Error:', error);
      toast.error('An unexpected error occurred');
    } finally {
      setIsTestingSms(false);
    }
  };

  return (
    <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mx-2">
      <h3 className="text-amber-800 font-medium mb-3">SMS Notification Testing</h3>
      <div className="flex flex-wrap gap-2">
        <Button 
          variant="outline" 
          size="sm" 
          className="bg-white border-amber-300"
          onClick={handleTestTrigger}
          disabled={isTestingTrigger}
        >
          <Wrench className="h-4 w-4 mr-2 text-amber-700" />
          {isTestingTrigger ? 'Setting up...' : 'Setup SMS Trigger'}
        </Button>
        <Button 
          variant="outline" 
          size="sm"
          className="bg-white border-amber-300"
          onClick={handleTestSms}
          disabled={isTestingSms}
        >
          <Bell className="h-4 w-4 mr-2 text-amber-700" />
          {isTestingSms ? 'Sending...' : 'Test SMS Notification'}
        </Button>
      </div>
      <p className="text-xs text-amber-700 mt-2">
        These buttons are for testing purposes only. First set up the trigger, then try sending a test notification.
      </p>
    </div>
  );
}
