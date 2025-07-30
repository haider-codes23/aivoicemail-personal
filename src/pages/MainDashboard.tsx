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
import { CalendarIcon } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Skeleton } from "@/components/ui/skeleton";

export default function MainDashboard() {
  const { user } = useAuth();
  const isMobile = useIsMobile();
  const [bookingValue, setBookingValue] = useState(50);
  const [timeRange, setTimeRange] = useState<TimeRange>('month');
  const { displayCalls, totalBookings, hasPhoneNumber, isLoading: isLoadingCalls } = useCallsData();
  const chartData = getFilteredAndGroupedCalls(displayCalls, timeRange);
  
  // Prefetch user settings data when landing on the dashboard
  const { refetchSettings, isLoading: isLoadingSettings } = useUserSettings();
  
  useEffect(() => {
    if (user?.id) {
      console.log("Prefetching user settings data for account and settings pages");
      refetchSettings();
    }
  }, [user?.id, refetchSettings]);

  const isLoading = isLoadingCalls || isLoadingSettings;

  // Skeleton loader for cards
  const CardSkeleton = () => (
    <Card className="overflow-hidden border-slate-200 shadow-sm animate-pulse">
      <CardContent className="p-4">
        <div className="space-y-3">
          <Skeleton className="h-8 w-40" />
          <Skeleton className="h-32 w-full" />
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="p-4 md:p-6 space-y-6 bg-white animate-fade-in">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Centered Dashboard Header */}
        <div className="flex flex-col items-center text-center">
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900 bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-transparent">
            Dashboard
          </h1>
          <p className="text-muted-foreground text-sm md:text-base animate-appear">
            Welcome back
            <span className="font-medium text-primary ml-1 animate-appear delay-300">
              {user?.email ? `${user.email.split('@')[0]}` : ''}
            </span>
          </p>
          
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger>
                <Badge variant="outline" className="mt-3 bg-slate-50 py-1.5 px-3 flex items-center gap-1.5 border-slate-200 shadow-sm hover:bg-slate-100 transition-colors">
                  <CalendarIcon className="h-3.5 w-3.5 text-slate-500" />
                  <span>{new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</span>
                </Badge>
              </TooltipTrigger>
              <TooltipContent>
                <p className="text-xs">Today's date</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>

        <Separator className="my-4" />

        {/* Only show the alert when data is loaded AND we know there's no phone number */}
        {!isLoading && !hasPhoneNumber && (
          <Alert className="bg-[#e6f3fc] border border-[#0089dc] text-[#0089dc] animate-appear">
            <AlertDescription>
              This is example data. To start receiving real calls,{" "}
              <Link to="/dashboard/account" className="font-medium underline decoration-violet-500 underline-offset-4 hover:text-violet-800">
                set up your ääni voicemail number
              </Link>
              .
            </AlertDescription>
          </Alert>
        )}

        <div className="grid grid-cols-1 gap-6">
          {isLoading ? (
            <>
              <CardSkeleton />
              <CardSkeleton />
              <CardSkeleton />
            </>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-1 gap-6">
                <Card className="overflow-hidden border-slate-200 shadow-sm animate-appear delay-100 hover:shadow-md transition-all duration-300">
                  <CardContent className="p-0">
                    <RevenueCard 
                      totalBookings={totalBookings} 
                      bookingValue={bookingValue} 
                      setBookingValue={setBookingValue} 
                    />
                  </CardContent>
                </Card>
              </div>

              <Card className="overflow-hidden border-slate-200 shadow-sm animate-appear delay-300 hover:shadow-md transition-all duration-300">
                <CardContent className="p-0">
                  <CallsChart 
                    chartData={chartData} 
                    timeRange={timeRange} 
                    onTimeRangeChange={setTimeRange} 
                  />
                </CardContent>
              </Card>

              <Card className="overflow-hidden border-slate-200 shadow-sm animate-appear delay-700 hover:shadow-md transition-all duration-300">
                <CardContent className="p-0">
                  <CallsList calls={displayCalls} />
                </CardContent>
              </Card>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
