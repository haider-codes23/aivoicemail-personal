
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { UserData } from "@/types/admin";
import { useToast } from "@/components/ui/use-toast";
import { UserItem } from "./UserItem";

export function UsersList() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [expandedUser, setExpandedUser] = useState<string | null>(null);

  const { data: users, isLoading } = useQuery({
    queryKey: ['users'],
    queryFn: async () => {
      const { data: profiles, error } = await supabase
        .from('profiles')
        .select(`
          *,
          user_roles (
            role
          ),
          user_settings (
            cheslin_phone_number
          )
        `);

      if (error) throw error;

      return profiles.map((profile: any) => ({
        id: profile.id,
        email: '',
        firstName: profile.first_name,
        lastName: profile.last_name,
        cheslinPhoneNumber: profile.user_settings?.[0]?.cheslin_phone_number || null,
        role: profile.user_roles?.[0]?.role || 'user',
        createdAt: profile.updated_at || new Date().toISOString()
      })) as UserData[];
    }
  });

  const updateUserMutation = useMutation({
    mutationFn: async ({ userId, phoneNumber }: { userId: string, phoneNumber: string }) => {
      const { error } = await supabase
        .from('user_settings')
        .update({ cheslin_phone_number: phoneNumber })
        .eq('user_id', userId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast({
        title: "Success",
        description: "User information updated successfully",
      });
    },
    onError: (error) => {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message,
      });
    }
  });

  const handleUpdatePhone = (userId: string, phoneNumber: string) => {
    updateUserMutation.mutate({ userId, phoneNumber });
  };

  if (isLoading) {
    return <div>Loading users...</div>;
  }

  return (
    <div className="space-y-4">
      {users?.map((user) => (
        <UserItem
          key={user.id}
          user={user}
          isExpanded={expandedUser === user.id}
          onToggleExpand={() => setExpandedUser(expandedUser === user.id ? null : user.id)}
          onUpdatePhone={handleUpdatePhone}
        />
      ))}
    </div>
  );
}
