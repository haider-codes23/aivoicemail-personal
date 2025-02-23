
import { useAuth } from "@/contexts/AuthContext";
import { useState } from "react";
import { RevenueCard } from "@/components/dashboard/RevenueCard";
import { CallsChart } from "@/components/dashboard/CallsChart";
import { CallsList } from "@/components/dashboard/CallsList";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Link } from "react-router-dom";
import { useCallsData } from "@/hooks/useCallsData";
import { getFilteredAndGroupedCalls } from "@/utils/chartDataUtils";
import { TimeRange } from "@/types/calls";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";

export default function MainDashboard() {
  const { user } = useAuth();
  const [bookingValue, setBookingValue] = useState(50);
  const [timeRange, setTimeRange] = useState<TimeRange>('month');
  const { displayCalls, totalBookings, hasPhoneNumber } = useCallsData();

  const chartData = getFilteredAndGroupedCalls(displayCalls, timeRange);

  return (
    <ScrollArea className="h-[calc(100vh-60px)] md:h-screen">
      <div className="p-4 md:p-8 space-y-6">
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
                <Link 
                  to="/dashboard/account" 
                  className="font-medium underline decoration-violet-500 underline-offset-4 hover:text-violet-800"
                >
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
    </ScrollArea>
  );
}
