
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { TimeRange } from "@/types/calls";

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

  return (
    <Card className="mb-6 md:mb-8">
      <CardHeader>
        <div className="flex justify-between items-start">
          <div>
            <CardTitle>{getChartTitle()}</CardTitle>
            <CardDescription>
              {getChartDescription()}
            </CardDescription>
          </div>
          <Select value={timeRange} onValueChange={(value) => onTimeRangeChange(value as TimeRange)}>
            <SelectTrigger className="w-[140px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="day">Today</SelectItem>
              <SelectItem value="month">This Month</SelectItem>
              <SelectItem value="year">This Year</SelectItem>
            </SelectContent>
          </Select>
        </div>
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
              <XAxis dataKey="label" />
              <YAxis allowDecimals={false} />
              <Tooltip 
                formatter={(value: number) => [value, 'Calls']}
                labelFormatter={(label: string) => `Time: ${label}`}
              />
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
  );
}
