
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Typography } from "@/components/ui/typography";

interface RevenueCardProps {
  totalBookings: number;
  bookingValue: number;
  setBookingValue: (value: number) => void;
}

export function RevenueCard({ totalBookings, bookingValue, setBookingValue }: RevenueCardProps) {
  const totalRevenue = totalBookings * bookingValue;

  return (
    <div className="p-6">
      <CardHeader className="px-0 pb-4">
        <Typography variant="h3">Revenue Added</Typography>
      </CardHeader>
      <CardContent className="px-0">
        <div className="flex flex-col items-center space-y-4">
          <Typography 
            variant="h2" 
            className="text-3xl font-bold text-green-600"
          >
            {totalRevenue.toLocaleString('en-US', {
              style: 'currency',
              currency: 'USD',
              minimumFractionDigits: 0,
              maximumFractionDigits: 0
            })}
          </Typography>
          <div className="flex flex-wrap items-center gap-2">
            <Typography variant="muted">
              From {totalBookings} successful bookings ×
            </Typography>
            <Input
              type="number"
              value={bookingValue}
              onChange={e => setBookingValue(Number(e.target.value))}
              className="w-24 h-8 px-2 text-sm"
              min={0}
            />
            <Typography variant="muted">
              average booking value
            </Typography>
          </div>
        </div>
      </CardContent>
    </div>
  );
}
