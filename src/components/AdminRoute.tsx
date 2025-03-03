
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export default function AdminRoute({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate();

  const { data: isAdmin, isLoading } = useQuery({
    queryKey: ['isAdmin'],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return false;
      const { data, error } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', user.id)
        .single();
      if (error) return false;
      return data.role === 'admin';
    }
  });

  useEffect(() => {
    if (!isLoading && isAdmin === false) {
      toast.error("You don't have permission to access this page");
      navigate('/dashboard');
    }
  }, [isAdmin, isLoading, navigate]);

  // Show nothing while checking admin status or if not admin
  if (isLoading || !isAdmin) return null;

  return <>{children}</>;
}
