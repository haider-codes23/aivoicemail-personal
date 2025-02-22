import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { ChevronDown, ChevronUp, Phone, DollarSign } from "lucide-react";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";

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

interface Call {
  id: string;
  from_number: string;
  call_length: number;
  created_at: string;
  transcript: string;
  summary: string;
  reservation_success: boolean;
}

interface CallRowProps {
  call: Call;
}

function formatDuration(seconds: number): string {
  if (!seconds) return '0s';
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.round(seconds % 60);
  if (minutes === 0) return `${remainingSeconds}s`;
  return `${minutes}m ${remainingSeconds}s`;
}

function CallRow({
  call
}: CallRowProps) {
  const [isOpen, setIsOpen] = useState(false);
  return <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <CollapsibleTrigger className="w-full">
        <div className="border rounded-lg p-4 hover:bg-slate-50">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Phone className="h-5 w-5 text-slate-600" />
              <div className="text-left">
                <div className="font-medium">{call.from_number}</div>
                <div className="text-sm text-slate-500">
                  Duration: {formatDuration(call.call_length)}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <span className={cn("px-2 py-1 rounded-full text-sm", call.reservation_success ? "bg-green-100 text-green-800" : "bg-slate-100 text-slate-800")}>
                {call.reservation_success ? 'Booking' : 'No Booking'}
              </span>
              {isOpen ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
            </div>
          </div>
        </div>
      </CollapsibleTrigger>
      <CollapsibleContent>
        <div className="p-4 border-x border-b rounded-b-lg bg-slate-50">
          <div className="space-y-4">
            <div>
              <h4 className="font-medium mb-2">Call Summary</h4>
              <p className="text-sm text-slate-600">{call.summary}</p>
            </div>
            <div>
              <h4 className="font-medium mb-2">Call Transcript</h4>
              <p className="text-sm text-slate-600">{call.transcript}</p>
            </div>
          </div>
        </div>
      </CollapsibleContent>
    </Collapsible>;
}

export default function MainDashboard() {
  const { user } = useAuth();
  const [bookingValue, setBookingValue] = useState(50);

  const {
    data: calls
  } = useQuery({
    queryKey: ['calls'],
    queryFn: async () => {
      const {
        data: callsData,
        error
      } = await supabase.from('calls').select('*').order('created_at', {
        ascending: false
      });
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
  const totalRevenue = totalBookings * bookingValue;

  const callsByMonth = calls?.reduce((acc: Record<string, number>, call) => {
    const month = new Date(call.created_at).toLocaleString('default', {
      month: 'short'
    });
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

        <Card className="mb-4 md:mb-6">
          <CardHeader className="pb-4">
            <CardTitle className="text-lg">Revenue Added</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-center w-full mb-4">
              <span className="text-xl md:text-2xl font-bold text-green-600">
                {totalRevenue.toLocaleString('en-US', {
                  style: 'currency',
                  currency: 'USD',
                  minimumFractionDigits: 0,
                  maximumFractionDigits: 0
                })}
              </span>
            </div>
            <p className="text-sm text-slate-600 mt-2 flex flex-wrap items-center gap-2">
              <span>From {totalBookings} successful bookings ×</span>
              <Input
                type="number"
                value={bookingValue}
                onChange={e => setBookingValue(Number(e.target.value))}
                className="w-20 inline-flex h-6 px-2 py-0"
                min={0}
              />
              <span>average booking value</span>
            </p>
          </CardContent>
        </Card>

        <Card className="mb-6 md:mb-8">
          <CardHeader>
            <CardTitle>Calls Over Time</CardTitle>
            <CardDescription>
              Total number of AI calls processed per month
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[200px] md:h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorCalls" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Area type="monotone" dataKey="calls" stroke="#8b5cf6" fillOpacity={1} fill="url(#colorCalls)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Calls</CardTitle>
            <CardDescription>
              Your latest AI phone call interactions
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {calls?.map(call => <CallRow key={call.id} call={call} />)}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
