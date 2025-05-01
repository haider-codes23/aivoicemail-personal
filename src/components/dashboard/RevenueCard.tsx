
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { CircleDollarSign, TrendingUp } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

interface RevenueCardProps {
  totalBookings: number;
  bookingValue: number;
  setBookingValue: (value: number) => void;
}

export function RevenueCard({ totalBookings, bookingValue, setBookingValue }: RevenueCardProps) {
  const totalRevenue = totalBookings * bookingValue;
  const isMobile = useIsMobile();

  return (
    <div className="p-4 md:p-6">
      <CardHeader className="px-0 pb-3 md:pb-4">
        <CardTitle className="flex items-center gap-2 text-base md:text-lg font-semibold tracking-tight">
          <div className="flex items-center justify-center p-1.5 bg-green-100 rounded-full">
            <TrendingUp className="h-4 w-4 md:h-5 md:w-5 text-green-600" />
          </div>
          <span className="bg-gradient-to-r from-green-700 to-green-500 bg-clip-text text-transparent">
            Revenue Added
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="px-0">
        <div className="flex flex-col md:flex-row justify-between items-center md:items-end gap-4 md:gap-8">
          <div className="space-y-2 w-full md:w-auto">
            <p className="text-sm text-muted-foreground flex items-center gap-1.5">
              <CircleDollarSign className="h-3.5 w-3.5 text-green-500" />
              <span>Total Revenue</span>
            </p>
            <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg p-3.5 md:p-5 text-center md:text-left border border-green-100 shadow-sm hover:shadow-md transition-all duration-300 group">
              <span className="text-2xl md:text-4xl font-bold text-green-600 group-hover:text-green-700 transition-colors">
                {totalRevenue.toLocaleString('en-US', {
                  style: 'currency',
                  currency: 'USD',
                  minimumFractionDigits: 0,
                  maximumFractionDigits: 0
                })}
              </span>
            </div>
          </div>
          
          <TooltipProvider>
            <div className="flex flex-wrap items-center justify-center md:justify-end gap-2 text-xs md:text-sm text-muted-foreground w-full md:w-auto p-2 md:p-0 rounded-md border border-slate-100 md:border-0 bg-slate-50/50 md:bg-transparent">
              <div className="flex items-center gap-2">
                <span>From</span>
                <span className="font-medium text-foreground bg-slate-100 px-2 py-1 rounded">{totalBookings} bookings</span>
                <span>×</span>
              </div>
              <div className="flex items-center gap-2">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div className="relative">
                      <Input
                        type="number"
                        value={bookingValue}
                        onChange={e => setBookingValue(Number(e.target.value))}
                        className="w-20 h-8 md:h-8 px-2 text-xs md:text-sm text-center border-green-200 focus:border-green-400 focus-visible:ring-green-200 shadow-sm"
                        min={0}
                      />
                    </div>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="text-xs">Adjust average booking value</p>
                  </TooltipContent>
                </Tooltip>
                <span className="whitespace-nowrap">avg. value</span>
              </div>
            </div>
          </TooltipProvider>
        </div>
      </CardContent>
    </div>
  );
}
