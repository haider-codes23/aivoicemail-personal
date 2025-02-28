
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { useCallUsage } from "@/hooks/useCallUsage";
import { useSubscription } from "@/hooks/useSubscription";
import { createCheckoutSession, createCustomerPortalSession } from "@/services/stripeService";
import { Loader2 } from "lucide-react";

// Price IDs for the different plans
const PLANS = {
  basic: "price_YOUR_BASIC_PLAN_ID",
  pro: "price_YOUR_PRO_PLAN_ID",
};

export default function UsageBillingCard() {
  const { callUsage, isLoading: isLoadingUsage } = useCallUsage();
  const { subscription, isLoading: isLoadingSubscription } = useSubscription();
  const [isCreatingCheckout, setIsCreatingCheckout] = useState(false);
  const [isOpeningPortal, setIsOpeningPortal] = useState(false);
  const { toast } = useToast();

  const hasActiveSubscription = subscription?.status === "active" || 
                               subscription?.status === "trialing";

  const handleSubscribe = async (priceId: string) => {
    try {
      setIsCreatingCheckout(true);
      const { url } = await createCheckoutSession(
        priceId,
        `${window.location.origin}/dashboard/account?success=true`,
        `${window.location.origin}/dashboard/account?canceled=true`
      );
      
      if (url) {
        window.location.href = url;
      }
    } catch (error) {
      console.error("Error creating checkout session:", error);
      toast({
        title: "Error",
        description: "Could not create checkout session. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsCreatingCheckout(false);
    }
  };

  const handleManageSubscription = async () => {
    try {
      setIsOpeningPortal(true);
      const { url } = await createCustomerPortalSession(
        `${window.location.origin}/dashboard/account`
      );
      
      if (url) {
        window.location.href = url;
      }
    } catch (error) {
      console.error("Error opening customer portal:", error);
      toast({
        title: "Error",
        description: "Could not open customer portal. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsOpeningPortal(false);
    }
  };

  // Format subscription period
  const formatSubscriptionPeriod = () => {
    if (!subscription || !subscription.current_period_end) return "N/A";
    
    const endDate = new Date(subscription.current_period_end * 1000);
    return endDate.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  // Determine subscription status text and color
  const getSubscriptionStatusInfo = () => {
    if (!subscription) return { text: "No Subscription", color: "text-slate-500" };
    
    switch (subscription.status) {
      case "active":
        return { text: "Active", color: "text-green-600" };
      case "trialing":
        return { text: "Trial", color: "text-blue-600" };
      case "past_due":
        return { text: "Past Due", color: "text-orange-600" };
      case "canceled":
        return { text: "Canceled", color: "text-red-600" };
      case "unpaid":
        return { text: "Unpaid", color: "text-red-600" };
      default:
        return { text: subscription.status, color: "text-slate-500" };
    }
  };

  const statusInfo = getSubscriptionStatusInfo();

  return (
    <Card>
      <CardHeader className="p-3 md:p-6">
        <CardTitle className="text-base md:text-xl">Usage and Billing Information</CardTitle>
      </CardHeader>
      <CardContent className="p-3 md:p-6 space-y-6">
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

        {/* Subscription Information */}
        <div className="space-y-2">
          <h3 className="text-xs md:text-sm font-medium">Subscription</h3>
          <div className="rounded-md bg-slate-50 p-3">
            {isLoadingSubscription ? (
              <p className="text-xs text-slate-500">Loading subscription data...</p>
            ) : (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs md:text-sm text-slate-700">Status</span>
                  <span className={`text-xs md:text-sm font-medium ${statusInfo.color}`}>
                    {statusInfo.text}
                  </span>
                </div>
                
                {hasActiveSubscription && (
                  <>
                    <div className="flex items-center justify-between">
                      <span className="text-xs md:text-sm text-slate-700">Current Period Ends</span>
                      <span className="text-xs md:text-sm font-medium">
                        {formatSubscriptionPeriod()}
                      </span>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Subscription Management */}
        <div className="space-y-2">
          {hasActiveSubscription ? (
            <Button
              onClick={handleManageSubscription}
              className="w-full"
              variant="outline"
              disabled={isOpeningPortal}
            >
              {isOpeningPortal ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  <span>Loading...</span>
                </>
              ) : (
                "Manage Subscription"
              )}
            </Button>
          ) : (
            <div className="space-y-2">
              <h3 className="text-xs md:text-sm font-medium">Choose a Plan</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <Card className="bg-white">
                  <CardContent className="p-3">
                    <div className="space-y-2">
                      <h4 className="font-semibold text-sm">Basic Plan</h4>
                      <p className="text-slate-600 text-xs">$10/month + $0.05/minute</p>
                      <Button
                        onClick={() => handleSubscribe(PLANS.basic)}
                        className="w-full mt-2"
                        size="sm"
                        disabled={isCreatingCheckout}
                      >
                        {isCreatingCheckout ? (
                          <>
                            <Loader2 className="mr-2 h-3 w-3 animate-spin" />
                            <span>Loading...</span>
                          </>
                        ) : (
                          "Subscribe"
                        )}
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-white border-violet-200">
                  <CardContent className="p-3">
                    <div className="space-y-2">
                      <h4 className="font-semibold text-sm">Pro Plan</h4>
                      <p className="text-slate-600 text-xs">$30/month + $0.03/minute</p>
                      <Button
                        onClick={() => handleSubscribe(PLANS.pro)}
                        className="w-full mt-2"
                        size="sm"
                        variant="default"
                        disabled={isCreatingCheckout}
                      >
                        {isCreatingCheckout ? (
                          <>
                            <Loader2 className="mr-2 h-3 w-3 animate-spin" />
                            <span>Loading...</span>
                          </>
                        ) : (
                          "Subscribe"
                        )}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
