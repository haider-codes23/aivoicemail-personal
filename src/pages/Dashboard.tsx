
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import Sidebar from "@/components/dashboard/Sidebar";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { ChevronDown, ChevronUp, Phone, DollarSign } from "lucide-react";
import { useState } from "react";

// Temporary mock data - will be replaced with real data from Supabase
const mockData = [
  { month: 'Jan', calls: 30 },
  { month: 'Feb', calls: 45 },
  { month: 'Mar', calls: 35 },
  { month: 'Apr', calls: 60 },
  { month: 'May', calls: 55 },
  { month: 'Jun', calls: 80 },
];

const mockCalls = [
  {
    id: 1,
    phoneNumber: '+1 (555) 123-4567',
    outcome: 'Booking',
    duration: '5:23',
    transcript: 'Hello, I would like to make a reservation for tonight...',
  },
  {
    id: 2,
    phoneNumber: '+1 (555) 987-6543',
    outcome: 'No Booking',
    duration: '3:45',
    transcript: 'Hi, I was calling to ask about your opening hours...',
  },
];

// Mock revenue calculation data
const AVERAGE_BOOKING_VALUE = 150; // Average spend per booking in dollars
const totalBookings = mockCalls.filter(call => call.outcome === 'Booking').length;
const totalRevenue = totalBookings * AVERAGE_BOOKING_VALUE;

interface CallRowProps {
  call: typeof mockCalls[0];
}

function CallRow({ call }: CallRowProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <CollapsibleTrigger className="w-full">
        <div className="border rounded-lg p-4 hover:bg-slate-50">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Phone className="h-5 w-5 text-slate-600" />
              <div className="text-left">
                <div className="font-medium">{call.phoneNumber}</div>
                <div className="text-sm text-slate-500">Duration: {call.duration}</div>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <span className={cn(
                "px-2 py-1 rounded-full text-sm",
                call.outcome === 'Booking' 
                  ? "bg-green-100 text-green-800" 
                  : "bg-slate-100 text-slate-800"
              )}>
                {call.outcome}
              </span>
              {isOpen ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
            </div>
          </div>
        </div>
      </CollapsibleTrigger>
      <CollapsibleContent>
        <div className="p-4 border-x border-b rounded-b-lg bg-slate-50">
          <h4 className="font-medium mb-2">Call Transcript</h4>
          <p className="text-sm text-slate-600">{call.transcript}</p>
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}

export default function Dashboard() {
  const { user } = useAuth();

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />
      
      <main className="flex-1 ml-64 p-8">
        <div className="max-w-6xl">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-slate-900">Main Dashboard</h1>
            <p className="text-slate-600">Welcome back, {user?.email}</p>
          </div>

          <Card className="mb-6">
            <CardHeader className="pb-4">
              <CardTitle className="text-lg">Revenue Added</CardTitle>
              <CardDescription>
                Based on successful bookings and average customer spend
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <DollarSign className="h-5 w-5 text-green-600" />
                <span className="text-2xl font-bold text-green-600">
                  {totalRevenue.toLocaleString('en-US', {
                    style: 'currency',
                    currency: 'USD',
                    minimumFractionDigits: 0,
                    maximumFractionDigits: 0,
                  })}
                </span>
              </div>
              <p className="text-sm text-slate-600 mt-2">
                From {totalBookings} successful {totalBookings === 1 ? 'booking' : 'bookings'} × ${AVERAGE_BOOKING_VALUE} average value
              </p>
            </CardContent>
          </Card>

          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Calls Over Time</CardTitle>
              <CardDescription>
                Total number of AI calls processed per month
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={mockData}>
                    <defs>
                      <linearGradient id="colorCalls" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Area 
                      type="monotone" 
                      dataKey="calls" 
                      stroke="#8b5cf6" 
                      fillOpacity={1} 
                      fill="url(#colorCalls)" 
                    />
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
                {mockCalls.map((call) => (
                  <CallRow key={call.id} call={call} />
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
