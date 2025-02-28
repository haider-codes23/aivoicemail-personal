
import { useAuth } from "@/contexts/AuthContext";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { CallUsageStats } from "@/types/calls";
import { startOfMonth, endOfDay } from "date-fns";
import { useUserSettings } from "@/hooks/useUserSettings";

export function useCallUsage() {
  const { user } = useAuth();
  const { userSettings } = useUserSettings();
  
  // Function to format minutes and seconds
  const formatUsage = (totalMinutes: number): string => {
    const minutes = Math.floor(totalMinutes);
    // Convert decimal part to seconds (e.g., 0.75 minutes = 45 seconds)
    const seconds = Math.round((totalMinutes - minutes) * 60);
    return `${minutes}m ${seconds}s`;
  };

  const { data: callUsage, isLoading } = useQuery({
    queryKey: ['callUsage', user?.id, userSettings?.cheslin_phone_number],
    queryFn: async (): Promise<CallUsageStats> => {
      try {
        if (!user?.id || !userSettings?.cheslin_phone_number) {
          throw new Error("User not authenticated or no phone number");
        }

        // Get the start of the current month
        const currentMonthStart = startOfMonth(new Date());
        const today = endOfDay(new Date());
        
        // Query to sum call_length for calls in the current month for this user's phone number
        const { data, error } = await supabase
          .from('calls')
          .select('call_length')
          .eq('cheslin_phone_number', userSettings.cheslin_phone_number)
          .gte('created_at', currentMonthStart.toISOString())
          .lte('created_at', today.toISOString());

        if (error) {
          console.error("Error fetching call usage:", error);
          throw error;
        }

        // Calculate total minutes - call_length is already in minutes with decimal
        const totalMinutes = data.reduce((sum, call) => {
          // Handle null or undefined call_length
          const callLengthMinutes = call.call_length || 0;
          return sum + callLengthMinutes;
        }, 0);

        return {
          totalMinutes,
          totalSeconds: Math.round((totalMinutes % 1) * 60), // Just the seconds part
          formattedUsage: formatUsage(totalMinutes),
          creditsRemaining: userSettings.credits_remaining
        };
      } catch (error) {
        console.error("Call usage calculation error:", error);
        // Return default values if there's an error
        return {
          totalMinutes: 0,
          totalSeconds: 0,
          formattedUsage: "0m 0s",
          creditsRemaining: userSettings?.credits_remaining || 0
        };
      }
    },
    enabled: !!user?.id && !!userSettings?.cheslin_phone_number
  });

  return {
    callUsage: callUsage || { 
      totalMinutes: 0, 
      totalSeconds: 0, 
      formattedUsage: "0m 0s",
      creditsRemaining: userSettings?.credits_remaining || 0
    },
    isLoading
  };
}
