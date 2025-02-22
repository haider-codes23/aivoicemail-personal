
import { useAuth } from "@/contexts/AuthContext";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useState } from "react";
import { RevenueCard } from "@/components/dashboard/RevenueCard";
import { CallsChart } from "@/components/dashboard/CallsChart";
import { CallsList } from "@/components/dashboard/CallsList";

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

export default function MainDashboard() {
  const { user } = useAuth();
  const [bookingValue, setBookingValue] = useState(50);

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

  const callsByMonth = calls?.reduce((acc: Record<string, number>, call) => {
    const month = new Date(call.created_at).toLocaleString('default', { month: 'short' });
    acc[month] = (acc[month] || 0) + 1;
    return acc;
  }, {}) || {};

  const chartData = Object.entries(callsByMonth).map(([month, calls]) => ({
    month,
    calls
  }));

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

        <CallsChart chartData={chartData} />

        <CallsList calls={calls || []} />
      </div>
    </div>
  );
}
