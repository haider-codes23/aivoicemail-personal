
import { useAuth } from "@/contexts/AuthContext";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { DatabaseCall, MockCall } from "@/types/calls";

export function useCallsData() {
  const { user } = useAuth();

  const { data: userSettings } = useQuery({
    queryKey: ['userSettings'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('user_settings')
        .select('cheslin_phone_number')
        .eq('user_id', user?.id)
        .single();

      if (error) throw error;
      return data;
    },
    enabled: !!user?.id
  });

  const { data: calls } = useQuery({
    queryKey: ['calls'],
    queryFn: async () => {
      const { data: callsData, error } = await supabase
        .from('calls')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      return (callsData as DatabaseCall[]).map(call => ({
        id: call.id,
        from_number: call.from_number,
        call_length: call.call_length,
        created_at: call.created_at,
        transcript: call.transcript || '',
        summary: call.summary || '',
        reservation_success: call.reservation_success
      }));
    },
    enabled: !!userSettings?.cheslin_phone_number && !!user?.id
  });

  const { data: mockCalls } = useQuery({
    queryKey: ['mockCalls'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('mock_calls')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as MockCall[];
    },
    enabled: !userSettings?.cheslin_phone_number && !!user?.id
  });

  const displayCalls = userSettings?.cheslin_phone_number ? (calls || []) : (mockCalls || []);
  const totalBookings = displayCalls.filter(call => call.reservation_success).length || 0;

  return {
    displayCalls,
    totalBookings,
    hasPhoneNumber: !!userSettings?.cheslin_phone_number,
  };
}
