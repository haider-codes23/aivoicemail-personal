
import { useAuth } from "@/contexts/AuthContext";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { CallUsageStats } from "@/types/calls";
import { startOfMonth, endOfDay } from "date-fns";

export function useCallUsage() {
  const { user } = useAuth();
  
  // Function to format minutes and seconds
  const formatUsage = (totalSeconds: number): string => {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = Math.round(totalSeconds % 60);
    return `${minutes}m ${seconds}s`;
  };

  const { data: callUsage, isLoading } = useQuery({
    queryKey: ['callUsage', user?.id],
    queryFn: async (): Promise<CallUsageStats> => {
      try {
        if (!user?.id) {
          throw new Error("User not authenticated");
        }

        // Get the start of the current month
        const currentMonthStart = startOfMonth(new Date());
        const today = endOfDay(new Date());
        
        // Query to sum call_length for calls in the current month
        const { data, error } = await supabase
          .from('calls')
          .select('call_length')
          .eq('user_id', user.id)
          .gte('created_at', currentMonthStart.toISOString())
          .lte('created_at', today.toISOString());

        if (error) {
          console.error("Error fetching call usage:", error);
          throw error;
        }

        // Calculate total seconds
        const totalSeconds = data.reduce((sum, call) => {
          // Handle null or undefined call_length
          const callLengthSeconds = call.call_length || 0;
          return sum + callLengthSeconds;
        }, 0);

        // Convert to minutes and seconds
        const totalMinutes = Math.floor(totalSeconds / 60);
        const remainingSeconds = Math.round(totalSeconds % 60);

        return {
          totalMinutes,
          totalSeconds: remainingSeconds,
          formattedUsage: formatUsage(totalSeconds)
        };
      } catch (error) {
        console.error("Call usage calculation error:", error);
        // Return default values if there's an error
        return {
          totalMinutes: 0,
          totalSeconds: 0,
          formattedUsage: "0m 0s"
        };
      }
    },
    enabled: !!user?.id
  });

  return {
    callUsage: callUsage || { totalMinutes: 0, totalSeconds: 0, formattedUsage: "0m 0s" },
    isLoading
  };
}
