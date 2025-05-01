
import { useAuth } from "@/contexts/AuthContext";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { DatabaseCall, MockCall } from "@/types/calls";

export function useCallsData() {
  const { user } = useAuth();

  const { data: userSettings, isLoading: isLoadingSettings } = useQuery({
    queryKey: ['userSettings', user?.id],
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

  const { data: calls, isLoading: isLoadingCalls } = useQuery({
    queryKey: ['calls'],
    queryFn: async () => {
      const { data: callsData, error } = await supabase
        .from('calls')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      return callsData as DatabaseCall[];
    },
    enabled: !!userSettings?.cheslin_phone_number
  });

  const { data: mockCalls, isLoading: isLoadingMockCalls } = useQuery({
    queryKey: ['mockCalls'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('mock_calls')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      // Transform the mock calls to match the DatabaseCall type
      return (data as MockCall[]).map(call => ({
        id: call.id,
        call_id: call.id, // Use id as call_id for mock data
        from_number: call.from_number,
        call_length: call.call_length,
        created_at: call.created_at,
        transcript: call.transcript || '',
        summary: call.summary || '',
        reservation_success: call.reservation_success,
        cheslin_phone_number: 'mock-number', // Add mock value
        user_id: user?.id || null, // Add user id if available
        variables: null, // Add required fields with null values
        metadata: null,
        updated_at: call.created_at // Use created_at as updated_at for mock data
      } as DatabaseCall));
    },
    enabled: !userSettings?.cheslin_phone_number && !isLoadingSettings
  });

  const isLoading = isLoadingSettings || isLoadingCalls || isLoadingMockCalls;
  const displayCalls = userSettings?.cheslin_phone_number ? (calls || []) : (mockCalls || []);
  const totalBookings = displayCalls.filter(call => call.reservation_success).length || 0;

  return {
    displayCalls,
    totalBookings,
    hasPhoneNumber: !!userSettings?.cheslin_phone_number,
    isLoading
  };
}
