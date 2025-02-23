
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

export default function MainDashboard() {
  const { user } = useAuth();
  const [bookingValue, setBookingValue] = useState(50);
  const [timeRange, setTimeRange] = useState<TimeRange>('month');
  const { displayCalls, totalBookings, hasPhoneNumber } = useCallsData();

  const chartData = getFilteredAndGroupedCalls(displayCalls, timeRange);

  return (
    <div className="p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-6 md:mb-8">
          <h1 className="text-xl md:text-2xl font-bold text-slate-900">Main Dashboard</h1>
          <p className="text-slate-600">Welcome back, {user?.email}</p>
        </div>

        {!hasPhoneNumber && (
          <Alert className="mb-6 bg-violet-50 border-violet-200">
            <AlertDescription className="text-violet-800">
              This is example data. To start receiving real calls,{" "}
              <Link to="/dashboard/account" className="font-medium underline hover:text-violet-900">
                set up your Cheslin voicemail number
              </Link>
              .
            </AlertDescription>
          </Alert>
        )}

        <RevenueCard
          totalBookings={totalBookings}
          bookingValue={bookingValue}
          setBookingValue={setBookingValue}
        />

        <CallsChart 
          chartData={chartData}
          timeRange={timeRange}
          onTimeRangeChange={setTimeRange}
        />

        <CallsList calls={displayCalls} />
      </div>
    </div>
  );
}
