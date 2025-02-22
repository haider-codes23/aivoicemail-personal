
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

interface RevenueCardProps {
  totalBookings: number;
  bookingValue: number;
  setBookingValue: (value: number) => void;
}

export function RevenueCard({ totalBookings, bookingValue, setBookingValue }: RevenueCardProps) {
  const totalRevenue = totalBookings * bookingValue;

  return (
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
  );
}
