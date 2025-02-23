
import { useAuth } from "@/contexts/AuthContext";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useState } from "react";
import { RevenueCard } from "@/components/dashboard/RevenueCard";
import { CallsChart } from "@/components/dashboard/CallsChart";
import { CallsList } from "@/components/dashboard/CallsList";
import { format, startOfDay, startOfMonth, startOfYear, isToday, isThisMonth, isThisYear, parse } from "date-fns";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Link } from "react-router-dom";

interface DatabaseCall {
  id: string;
  call_id: string;
  from_number: string;
  call_length: number;
  created_at: string;
  transcript: string;
  summary: string;
  reservation_success: boolean;
  cheslin_phone_number: string;
  user_id: string | null;
  variables: Record<string, any> | null;
  metadata: Record<string, any> | null;
  updated_at: string;
}

type TimeRange = 'day' | 'month' | 'year';

// Mock data for new users
const mockCalls = [
  {
    id: "mock1",
    from_number: "+1 (555) 123-4567",
    call_length: 3.5,
    created_at: new Date().toISOString(),
    transcript: "This is an example of how your call transcripts will appear.",
    summary: "Example summary of an AI call interaction.",
    reservation_success: true
  },
  {
    id: "mock2",
    from_number: "+1 (555) 987-6543",
    call_length: 2.8,
    created_at: new Date(Date.now() - 3600000).toISOString(), // 1 hour ago
    transcript: "Another example of a call transcript with your AI assistant.",
    summary: "Sample summary showing how calls will be documented.",
    reservation_success: false
  }
];

export default function MainDashboard() {
  const { user } = useAuth();
  const [bookingValue, setBookingValue] = useState(50);
  const [timeRange, setTimeRange] = useState<TimeRange>('month');

  const { data: userSettings } = useQuery({
    queryKey: ['userSettings'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('user_settings')
        .select('cheslin_phone_number')
        .eq('user_id', user?.id)
        .single();

      if (error) throw error;
      return data;
    }
  });

  const { data: calls } = useQuery({
    queryKey: ['calls'],
    queryFn: async () => {
      const { data: callsData, error } = await supabase
        .from('calls')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      return (callsData as DatabaseCall[]).map(call => ({
        id: call.id,
        from_number: call.from_number,
        call_length: call.call_length,
        created_at: call.created_at,
        transcript: call.transcript || '',
        summary: call.summary || '',
        reservation_success: call.reservation_success
      }));
    },
    enabled: !!userSettings?.cheslin_phone_number // Only fetch real calls if phone number is set
  });

  // Use mock data if no phone number is set, otherwise use real data
  const displayCalls = userSettings?.cheslin_phone_number ? (calls || []) : mockCalls;
  const totalBookings = displayCalls.filter(call => call.reservation_success).length || 0;

  const getFilteredAndGroupedCalls = () => {
    if (!displayCalls.length) return [];

    const now = new Date();
    let startDate;
    let formatString;
    let filterFn;
    let parseFormat;

    switch (timeRange) {
      case 'day':
        startDate = startOfDay(now);
        formatString = 'HH:00';
        parseFormat = 'HH:00';
        filterFn = (date: Date) => isToday(date);
        break;
      case 'month':
        startDate = startOfMonth(now);
        formatString = 'dd MMM';
        parseFormat = 'dd MMM';
        filterFn = (date: Date) => isThisMonth(date);
        break;
      case 'year':
        startDate = startOfYear(now);
        formatString = 'MMM';
        parseFormat = 'MMM';
        filterFn = (date: Date) => isThisYear(date);
        break;
    }

    const groupedCalls = displayCalls
      .filter(call => {
        const callDate = new Date(call.created_at);
        return filterFn(callDate);
      })
      .reduce((acc: Record<string, number>, call) => {
        const label = format(new Date(call.created_at), formatString);
        acc[label] = (acc[label] || 0) + 1;
        return acc;
      }, {});

    return Object.entries(groupedCalls)
      .map(([label, calls]) => ({
        label,
        calls,
        date: parse(label, parseFormat, new Date())
      }))
      .sort((a, b) => a.date.getTime() - b.date.getTime())
      .map(({ label, calls }) => ({ label, calls }));
  };

  const chartData = getFilteredAndGroupedCalls();

  return (
    <div className="p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-6 md:mb-8">
          <h1 className="text-xl md:text-2xl font-bold text-slate-900">Main Dashboard</h1>
          <p className="text-slate-600">Welcome back, {user?.email}</p>
        </div>

        {!userSettings?.cheslin_phone_number && (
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
