
import { format, startOfDay, startOfMonth, startOfYear, isToday, isThisMonth, isThisYear, parse } from "date-fns";
import { MockCall } from "@/types/calls";
import { TimeRange } from "@/types/calls";

export function getFilteredAndGroupedCalls(displayCalls: MockCall[], timeRange: TimeRange) {
  if (!displayCalls.length) return [];

  const now = new Date();
  let formatString;
  let filterFn;
  let parseFormat;

  switch (timeRange) {
    case 'day':
      formatString = 'HH:00';
      parseFormat = 'HH:00';
      filterFn = (date: Date) => isToday(date);
      break;
    case 'month':
      formatString = 'dd MMM';
      parseFormat = 'dd MMM';
      filterFn = (date: Date) => isThisMonth(date);
      break;
    case 'year':
      formatString = 'MMM';
      parseFormat = 'MMM';
      filterFn = (date: Date) => isThisYear(date);
      break;
  }

  const groupedCalls = displayCalls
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
      date: parse(label, parseFormat, new Date())
    }))
    .sort((a, b) => a.date.getTime() - b.date.getTime())
    .map(({ label, calls }) => ({ label, calls }));
}
