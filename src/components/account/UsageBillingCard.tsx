
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CreditCard, Info } from "lucide-react";
import { useCallUsage } from "@/hooks/useCallUsage";
import { useStripeBilling } from "@/hooks/useStripeBilling";
import { useUserSettings } from "@/hooks/useUserSettings";
import { useStripeCustomer } from "@/hooks/useStripeCustomer";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export default function UsageBillingCard() {
  const { callUsage, isLoading: isLoadingUsage } = useCallUsage();
  const { openBillingPortal, isLoading: isLoadingBilling } = useStripeBilling();
  const { userSettings } = useUserSettings();
  const { createOrGetStripeCustomer, isLoading: isLoadingCustomer } = useStripeCustomer();
  const { session } = useAuth();
  const { toast } = useToast();
  const [buttonText, setButtonText] = useState("Manage Billing");
  const [diagnosticData, setDiagnosticData] = useState<any>(null);
  const [isLoadingDiagnostic, setIsLoadingDiagnostic] = useState(false);
  
  const handleManageBilling = async () => {
    if (!session) {
      toast({
        title: "Error",
        description: "You must be logged in to access billing",
        variant: "destructive",
      });
      return;
    }
    
    setButtonText("Connecting to Stripe...");
    
    try {
      // First ensure we have a Stripe customer
      if (!userSettings?.stripe_customer_id) {
        setButtonText("Creating Stripe customer...");
        const customerId = await createOrGetStripeCustomer();
        if (!customerId) {
          setButtonText("Manage Billing");
          toast({
            title: "Stripe Error",
            description: "Failed to create Stripe customer",
            variant: "destructive",
          });
          return;
        }
      }
      
      setButtonText("Opening billing portal...");
      await openBillingPortal();
      // No need to reset button text here as we will be redirected
    } catch (error) {
      console.error("Billing portal error:", error);
      
      setButtonText("Manage Billing");
      
      toast({
        title: "Billing Portal Error",
        description: error.message || "Could not connect to billing portal. Please try again later.",
        variant: "destructive",
      });
    }
  };

  const callDiagnosticEndpoint = async () => {
    setIsLoadingDiagnostic(true);
    try {
      const { data, error } = await supabase.functions.invoke("create-stripe-customer/diagnostic", {
        body: {},
      });
      
      if (error) {
        console.error("Diagnostic endpoint error:", error);
        toast({
          title: "Diagnostic Error",
          description: error.message || "Error calling diagnostic endpoint",
          variant: "destructive",
        });
        return;
      }
      
      console.log("Diagnostic response:", data);
      setDiagnosticData(data);
      
      toast({
        title: "Diagnostic Complete",
        description: "Check console for detailed information",
      });
    } catch (error) {
      console.error("Error calling diagnostic endpoint:", error);
      toast({
        title: "Diagnostic Error",
        description: "An unexpected error occurred",
        variant: "destructive",
      });
    } finally {
      setIsLoadingDiagnostic(false);
    }
  };

  const callHttpFormatTest = async () => {
    setIsLoadingDiagnostic(true);
    try {
      const { data, error } = await supabase.functions.invoke("create-stripe-customer/http-format", {
        body: {},
      });
      
      if (error) {
        console.error("HTTP format test error:", error);
        toast({
          title: "HTTP Format Test Error",
          description: error.message || "Error calling HTTP format test",
          variant: "destructive",
        });
        return;
      }
      
      console.log("HTTP format test response:", data);
      setDiagnosticData(data);
      
      toast({
        title: "HTTP Format Test Complete",
        description: "Check console for format recommendations",
      });
    } catch (error) {
      console.error("Error calling HTTP format test:", error);
      toast({
        title: "HTTP Format Test Error",
        description: "An unexpected error occurred",
        variant: "destructive",
      });
    } finally {
      setIsLoadingDiagnostic(false);
    }
  };

  return (
    <Card>
      <CardHeader className="p-3 md:p-6">
        <CardTitle className="text-base md:text-xl">Usage and Billing Information</CardTitle>
      </CardHeader>
      <CardContent className="p-3 md:p-6">
        {/* Monthly Usage Stats */}
        <div className="space-y-2">
          <h3 className="text-xs md:text-sm font-medium">Current Month Usage</h3>
          <div className="rounded-md bg-slate-50 p-3">
            {isLoadingUsage ? (
              <p className="text-xs text-slate-500">Loading usage data...</p>
            ) : (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs md:text-sm text-slate-700">Total Call Time</span>
                  <span className="text-xs md:text-sm font-medium">{callUsage.formattedUsage}</span>
                </div>
              </div>
            )}
          </div>
          <p className="text-[10px] md:text-xs text-slate-500">
            Usage resets on the 1st of each month at 12:00 AM
          </p>
        </div>
        
        {/* Credits Remaining */}
        {userSettings?.credits_remaining !== undefined && (
          <div className="mt-4 space-y-2">
            <h3 className="text-xs md:text-sm font-medium">Credits</h3>
            <div className="rounded-md bg-slate-50 p-3">
              <div className="flex items-center justify-between">
                <span className="text-xs md:text-sm text-slate-700">Remaining Credits</span>
                <span className="text-xs md:text-sm font-medium">
                  {userSettings.credits_remaining} mins
                </span>
              </div>
            </div>
          </div>
        )}
        
        {/* Stripe Customer Status */}
        <div className="mt-4 space-y-2">
          <h3 className="text-xs md:text-sm font-medium">Billing Status</h3>
          <div className="rounded-md bg-slate-50 p-3">
            <div className="flex items-center justify-between">
              <span className="text-xs md:text-sm text-slate-700">Stripe Customer</span>
              <span className="text-xs md:text-sm font-medium">
                {userSettings?.stripe_customer_id ? "Connected" : "Not Set Up"}
              </span>
            </div>
          </div>
        </div>
        
        {/* Diagnostic Information */}
        {diagnosticData && (
          <div className="mt-4 space-y-2">
            <h3 className="text-xs md:text-sm font-medium">Diagnostic Information</h3>
            <div className="rounded-md bg-slate-50 p-3">
              <pre className="text-xs overflow-auto max-h-32">{JSON.stringify(diagnosticData, null, 2)}</pre>
            </div>
          </div>
        )}
      </CardContent>
      <CardFooter className="p-3 md:p-6 pt-0 flex flex-col space-y-2">
        <Button 
          variant="outline" 
          size="sm"
          className="w-full"
          onClick={handleManageBilling}
          disabled={isLoadingBilling || isLoadingCustomer || !session}
        >
          <CreditCard className="mr-2 h-4 w-4" />
          {isLoadingBilling || isLoadingCustomer ? "Processing..." : buttonText}
        </Button>
        
        {/* Temporary Diagnostic Buttons */}
        <div className="flex w-full gap-2">
          <Button 
            variant="secondary" 
            size="sm"
            className="w-full"
            onClick={callDiagnosticEndpoint}
            disabled={isLoadingDiagnostic}
          >
            <Info className="mr-2 h-4 w-4" />
            {isLoadingDiagnostic ? "Loading..." : "Run Diagnostic"}
          </Button>
          
          <Button 
            variant="secondary" 
            size="sm"
            className="w-full"
            onClick={callHttpFormatTest}
            disabled={isLoadingDiagnostic}
          >
            <Info className="mr-2 h-4 w-4" />
            {isLoadingDiagnostic ? "Loading..." : "HTTP Format Test"}
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}
