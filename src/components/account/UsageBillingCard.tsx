
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useCallUsage } from "@/hooks/useCallUsage";

export default function UsageBillingCard() {
  const { callUsage, isLoading: isLoadingUsage } = useCallUsage();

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
                <div className="flex items-center justify-between">
                  <span className="text-xs md:text-sm text-slate-700">Credits Remaining</span>
                  <span className="text-xs md:text-sm font-medium">{callUsage.creditsRemaining} min</span>
                </div>
              </div>
            )}
          </div>
          <p className="text-[10px] md:text-xs text-slate-500">
            Usage resets on the 1st of each month at 12:00 AM
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
