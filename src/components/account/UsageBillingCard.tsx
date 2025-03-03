
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CreditCard } from "lucide-react";
import { useCallUsage } from "@/hooks/useCallUsage";
import { useStripeBilling } from "@/hooks/useStripeBilling";
import { useUserSettings } from "@/hooks/useUserSettings";
import { useStripeCustomer } from "@/hooks/useStripeCustomer";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";

export default function UsageBillingCard() {
  const { callUsage, isLoading: isLoadingUsage } = useCallUsage();
  const { openBillingPortal, isLoading: isLoadingBilling } = useStripeBilling();
  const { userSettings } = useUserSettings();
  const { createOrGetStripeCustomer, isLoading: isLoadingCustomer } = useStripeCustomer();
  const { session } = useAuth();
  const { toast } = useToast();
  const [buttonText, setButtonText] = useState("Manage Billing");
  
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
      </CardContent>
      <CardFooter className="p-3 md:p-6 pt-0">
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
      </CardFooter>
    </Card>
  );
}
