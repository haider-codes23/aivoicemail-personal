
import { useQuery } from "@tanstack/react-query";
import { getSubscription } from "@/services/stripeService";
import { useAuth } from "@/contexts/AuthContext";

export function useSubscription() {
  const { user } = useAuth();

  const {
    data: subscription,
    isLoading,
    error,
    refetch
  } = useQuery({
    queryKey: ['subscription', user?.id],
    queryFn: getSubscription,
    enabled: !!user?.id,
  });

  return {
    subscription,
    isLoading,
    error,
    refetchSubscription: refetch
  };
}
