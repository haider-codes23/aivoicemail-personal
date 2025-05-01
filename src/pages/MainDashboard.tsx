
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
import { Separator } from "@/components/ui/separator";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useIsMobile } from "@/hooks/use-mobile";

export default function MainDashboard() {
  const { user } = useAuth();
  const isMobile = useIsMobile();
  const [bookingValue, setBookingValue] = useState(50);
  const [timeRange, setTimeRange] = useState<TimeRange>('month');
  const { displayCalls, totalBookings, hasPhoneNumber } = useCallsData();
  const chartData = getFilteredAndGroupedCalls(displayCalls, timeRange);
  
  // Prefetch user settings data when landing on the dashboard
  const { refetchSettings, isLoading } = useUserSettings();
  
  useEffect(() => {
    if (user?.id) {
      console.log("Prefetching user settings data for account and settings pages");
      refetchSettings();
    }
  }, [user?.id, refetchSettings]);

  return (
    <div className="p-4 md:p-6 space-y-6 bg-white animate-fade-in">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Dashboard</h1>
            <p className="text-muted-foreground">
              Welcome back{user?.email ? `, ${user.email.split('@')[0]}` : ''}
            </p>
          </div>
          
          <Badge variant="outline" className="mt-2 md:mt-0 bg-slate-50 py-1 px-3">
            {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
          </Badge>
        </div>

        <Separator className="my-4" />

        {!hasPhoneNumber && (
          <Alert className="bg-violet-50 border-violet-200 text-violet-900 animate-appear">
            <AlertDescription>
              This is example data. To start receiving real calls,{" "}
              <Link to="/dashboard/account" className="font-medium underline decoration-violet-500 underline-offset-4 hover:text-violet-800">
                set up your Cheslin voicemail number
              </Link>
              .
            </AlertDescription>
          </Alert>
        )}

        <div className="grid grid-cols-1 gap-6">
          <div className="grid grid-cols-1 md:grid-cols-1 gap-6">
            <Card className="overflow-hidden border-slate-200 shadow-sm animate-appear delay-100">
              <CardContent className="p-0">
                <RevenueCard 
                  totalBookings={totalBookings} 
                  bookingValue={bookingValue} 
                  setBookingValue={setBookingValue} 
                />
              </CardContent>
            </Card>
          </div>

          <Card className="overflow-hidden border-slate-200 shadow-sm animate-appear delay-300">
            <CardContent className="p-0">
              <CallsChart 
                chartData={chartData} 
                timeRange={timeRange} 
                onTimeRangeChange={setTimeRange} 
              />
            </CardContent>
          </Card>

          <Card className="overflow-hidden border-slate-200 shadow-sm animate-appear delay-700">
            <CardContent className="p-0">
              <CallsList calls={displayCalls} />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
