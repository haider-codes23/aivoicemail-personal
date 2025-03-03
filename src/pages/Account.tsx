
import Sidebar from "@/components/dashboard/Sidebar";
import PersonalInformationCard from "@/components/account/PersonalInformationCard";
import CheslinNumberCard from "@/components/account/CheslinNumberCard";
import UsageBillingCard from "@/components/account/UsageBillingCard";
import { useUserSettings } from "@/hooks/useUserSettings";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useState } from "react";

export default function Account() {
  const { userSettings, isLoading, userId, refetchSettings } = useUserSettings();
  const { toast } = useToast();
  const [triggerHelperData, setTriggerHelperData] = useState<any>(null);
  const [isLoadingHelper, setIsLoadingHelper] = useState(false);

  const callTriggerHelper = async () => {
    setIsLoadingHelper(true);
    try {
      const { data, error } = await supabase.functions.invoke("create-stripe-customer/trigger-helper", {
        body: {},
      });
      
      if (error) {
        console.error("Trigger helper error:", error);
        toast({
          title: "Error",
          description: error.message || "Error calling trigger helper",
          variant: "destructive",
        });
        return;
      }
      
      console.log("Trigger helper response:", data);
      setTriggerHelperData(data);
      
      toast({
        title: "Trigger Helper",
        description: "Check console for SQL examples",
      });
    } catch (error) {
      console.error("Error calling trigger helper:", error);
      toast({
        title: "Error",
        description: "An unexpected error occurred",
        variant: "destructive",
      });
    } finally {
      setIsLoadingHelper(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-white">
      <Sidebar />
      
      <main className="flex-1 md:ml-64 p-2 md:p-8 mt-14 md:mt-0 bg-white">
        <div className="max-w-2xl mx-auto">
          <div className="mb-4 md:mb-8 px-2">
            <h1 className="text-lg md:text-2xl font-bold text-slate-900">Account Settings</h1>
            <p className="text-xs md:text-base text-slate-600">Manage your account details</p>
          </div>

          {/* Temporary Trigger Helper Button */}
          <div className="mb-4 px-2">
            <Button 
              variant="outline"
              onClick={callTriggerHelper}
              disabled={isLoadingHelper}
              className="mb-4 w-full"
            >
              {isLoadingHelper ? "Loading..." : "Show Database Trigger Examples"}
            </Button>
            
            {triggerHelperData && (
              <div className="bg-slate-50 p-4 rounded-md overflow-hidden mb-4">
                <h3 className="font-medium mb-2 text-sm">Database Trigger Examples</h3>
                <div className="bg-slate-100 p-2 rounded overflow-auto text-xs max-h-96">
                  <pre>{JSON.stringify(triggerHelperData, null, 2)}</pre>
                </div>
              </div>
            )}
          </div>

          <div className="space-y-3 md:space-y-6 px-2">
            <PersonalInformationCard />
            <CheslinNumberCard />
            <UsageBillingCard />
          </div>
        </div>
      </main>
    </div>
  );
}
