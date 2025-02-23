
import { useAuth } from "@/contexts/AuthContext";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useState } from "react";
import { RevenueCard } from "@/components/dashboard/RevenueCard";
import { CallsChart } from "@/components/dashboard/CallsChart";
import { CallsList } from "@/components/dashboard/CallsList";
import { format, startOfDay, startOfMonth, startOfYear, isToday, isThisMonth, isThisYear, parse } from "date-fns";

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

export default function MainDashboard() {
  const { user } = useAuth();
  const [bookingValue, setBookingValue] = useState(50);
  const [timeRange, setTimeRange] = useState<TimeRange>('month');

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
    }
  });

  const totalBookings = calls?.filter(call => call.reservation_success).length || 0;

  const getFilteredAndGroupedCalls = () => {
    if (!calls) return [];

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

    const groupedCalls = calls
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
        date: parse(label, parseFormat, new Date()) // Parse the label back to a date for sorting
      }))
      .sort((a, b) => a.date.getTime() - b.date.getTime()) // Sort chronologically
      .map(({ label, calls }) => ({ label, calls })); // Remove the date after sorting
  };

  const chartData = getFilteredAndGroupedCalls();

  return (
    <div className="p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-6 md:mb-8">
          <h1 className="text-xl md:text-2xl font-bold text-slate-900">Main Dashboard</h1>
          <p className="text-slate-600">Welcome back, {user?.email}</p>
        </div>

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

        <CallsList calls={calls || []} />
      </div>
    </div>
  );
}
