
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { TrendingUp } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";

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
          <TrendingUp className="h-4 w-4 md:h-5 md:w-5 text-green-500" />
          Revenue Added
        </CardTitle>
      </CardHeader>
      <CardContent className="px-0">
        <div className="flex flex-col md:flex-row justify-between items-center md:items-end gap-4 md:gap-8">
          <div className="space-y-1 w-full md:w-auto">
            <p className="text-sm text-muted-foreground">Total Revenue</p>
            <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg p-3 md:p-4 text-center md:text-left border border-green-100">
              <span className="text-2xl md:text-3xl font-bold text-green-600">
                {totalRevenue.toLocaleString('en-US', {
                  style: 'currency',
                  currency: 'USD',
                  minimumFractionDigits: 0,
                  maximumFractionDigits: 0
                })}
              </span>
            </div>
          </div>
          
          <div className="flex flex-wrap items-center justify-center md:justify-end gap-2 text-xs md:text-sm text-muted-foreground w-full md:w-auto">
            <div className="flex items-center gap-2">
              <span>From</span>
              <span className="font-medium text-foreground">{totalBookings} bookings</span>
              <span>×</span>
            </div>
            <div className="flex items-center gap-2">
              <Input
                type="number"
                value={bookingValue}
                onChange={e => setBookingValue(Number(e.target.value))}
                className="w-20 h-7 md:h-8 px-2 text-xs md:text-sm text-center"
                min={0}
              />
              <span>avg. value</span>
            </div>
          </div>
        </div>
      </CardContent>
    </div>
  );
}
