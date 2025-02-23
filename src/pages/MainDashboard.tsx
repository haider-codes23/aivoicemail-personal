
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
import { Typography } from "@/components/ui/typography";

export default function MainDashboard() {
  const { user } = useAuth();
  const [bookingValue, setBookingValue] = useState(50);
  const [timeRange, setTimeRange] = useState<TimeRange>('month');
  const { displayCalls, totalBookings, hasPhoneNumber } = useCallsData();

  const chartData = getFilteredAndGroupedCalls(displayCalls, timeRange);

  return (
    <div className="p-4 md:p-8 space-y-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <Typography variant="h2" className="text-slate-900">Dashboard</Typography>
          <Typography variant="muted">
            Welcome back, {user?.email}
          </Typography>
        </div>

        <Separator className="my-6" />

        {!hasPhoneNumber && (
          <Alert className="bg-violet-50 border-violet-200 text-violet-900">
            <AlertDescription>
              <Typography variant="p">
                This is example data. To start receiving real calls,{" "}
                <Link 
                  to="/dashboard/account" 
                  className="font-medium underline decoration-violet-500 underline-offset-4 hover:text-violet-800"
                >
                  set up your Cheslin voicemail number
                </Link>
                .
              </Typography>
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
