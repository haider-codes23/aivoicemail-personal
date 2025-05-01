
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useIsMobile } from "@/hooks/use-mobile";

type TimeRange = 'day' | 'month' | 'year';

interface ChartDataPoint {
  label: string;
  calls: number;
}

interface CallsChartProps {
  chartData: ChartDataPoint[];
  timeRange: TimeRange;
  onTimeRangeChange: (value: TimeRange) => void;
}

export function CallsChart({ chartData, timeRange, onTimeRangeChange }: CallsChartProps) {
  const isMobile = useIsMobile();
  
  const getChartTitle = () => {
    switch (timeRange) {
      case 'day':
        return 'Calls Today (By Hour)';
      case 'month':
        return 'Calls This Month (By Day)';
      case 'year':
        return 'Calls This Year (By Month)';
    }
  };

  const getChartDescription = () => {
    switch (timeRange) {
      case 'day':
        return 'Number of AI calls processed per hour today';
      case 'month':
        return 'Number of AI calls processed per day this month';
      case 'year':
        return 'Number of AI calls processed per month this year';
    }
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 shadow-md border rounded-md">
          <p className="font-medium text-sm">{`${label}`}</p>
          <p className="text-sm text-violet-600">{`${payload[0].value} calls`}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <Card className="mb-0">
      <CardHeader className="p-4 md:p-6 pb-2 md:pb-4">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
          <div>
            <CardTitle className="text-base md:text-lg">{getChartTitle()}</CardTitle>
            <CardDescription className="text-xs md:text-sm">
              {getChartDescription()}
            </CardDescription>
          </div>
          <Tabs 
            defaultValue={timeRange} 
            value={timeRange} 
            onValueChange={(value) => onTimeRangeChange(value as TimeRange)}
            className="w-full md:w-auto"
          >
            <TabsList className="grid grid-cols-3 w-full md:w-[240px]">
              <TabsTrigger value="day" className="text-xs md:text-sm">Today</TabsTrigger>
              <TabsTrigger value="month" className="text-xs md:text-sm">Month</TabsTrigger>
              <TabsTrigger value="year" className="text-xs md:text-sm">Year</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </CardHeader>
      <CardContent className="p-4 md:p-6 pt-0">
        <div className="h-[200px] md:h-[300px] w-full mt-6">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="colorCalls" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#9b87f5" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#9b87f5" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.3} />
              <XAxis 
                dataKey="label" 
                tick={{ fontSize: isMobile ? 10 : 12 }}
                tickMargin={8}
                axisLine={{ stroke: "#e5e7eb" }}
              />
              <YAxis 
                tick={{ fontSize: isMobile ? 10 : 12 }}
                tickMargin={8}
                axisLine={{ stroke: "#e5e7eb" }}
              />
              <Tooltip content={<CustomTooltip />} />
              <Area 
                type="monotone" 
                dataKey="calls" 
                stroke="#9b87f5" 
                strokeWidth={2}
                fillOpacity={1} 
                fill="url(#colorCalls)" 
                animationDuration={1000}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
