
import { useAuth } from "@/contexts/AuthContext";
import { useState, useEffect } from "react";
import { RevenueCard } from "@/components/dashboard/RevenueCard";
import { CallsChart } from "@/components/dashboard/CallsChart";
import { CallsList } from "@/components/dashboard/CallsList";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Link } from "react-router-dom";
import { useCallsData } from "@/hooks/useCallsData";
import { useUserSettings } from "@/hooks/useUserSettings";
import { getFilteredAndGroupedCalls } from "@/utils/chartDataUtils";
import { TimeRange } from "@/types/calls";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

export default function MainDashboard() {
  const { user } = useAuth();
  const [bookingValue, setBookingValue] = useState(50);
  const [timeRange, setTimeRange] = useState<TimeRange>('month');
  const { displayCalls, totalBookings, hasPhoneNumber } = useCallsData();
  const chartData = getFilteredAndGroupedCalls(displayCalls, timeRange);
  
  // Prefetch user settings data when landing on the dashboard
  const { refetchSettings, isLoading } = useUserSettings();
  
  // Use effect to ensure we fetch the latest data when the dashboard loads
  useEffect(() => {
    if (user?.id) {
      console.log("Prefetching user settings data for account and settings pages");
      // Force refetch to ensure we have the most current data
      refetchSettings({ force: true });
    }
  }, [user?.id, refetchSettings]);

  return (
    <div className="p-4 md:p-6 space-y-6 bg-white">
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome back, {user?.email}
          </p>
        </div>

        <Separator className="my-6" />

        {!hasPhoneNumber && (
          <Alert className="bg-violet-50 border-violet-200 text-violet-900">
            <AlertDescription>
              This is example data. To start receiving real calls,{" "}
              <Link to="/dashboard/account" className="font-medium underline decoration-violet-500 underline-offset-4 hover:text-violet-800">
                set up your Cheslin voicemail number
              </Link>
              .
            </AlertDescription>
          </Alert>
        )}

        <div className="grid gap-6">
          <Card className="overflow-hidden">
            <CardContent className="p-0">
              <RevenueCard 
                totalBookings={totalBookings} 
                bookingValue={bookingValue} 
                setBookingValue={setBookingValue} 
              />
            </CardContent>
          </Card>

          <Card className="overflow-hidden">
            <CardContent className="p-0">
              <CallsChart 
                chartData={chartData} 
                timeRange={timeRange} 
                onTimeRangeChange={setTimeRange} 
              />
            </CardContent>
          </Card>

          <Card className="overflow-hidden">
            <CardContent className="p-0">
              <CallsList calls={displayCalls} />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
