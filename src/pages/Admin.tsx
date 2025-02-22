
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { UserData } from "@/types/admin";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/use-toast";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { ChevronDown, ChevronUp, User } from "lucide-react";

interface AuthUser {
  id: string;
  email: string;
}

export default function Admin() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [expandedUser, setExpandedUser] = useState<string | null>(null);

  const { data: users, isLoading } = useQuery({
    queryKey: ['users'],
    queryFn: async () => {
      // Fetch profiles
      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('*');

      if (profilesError) throw profilesError;

      // Fetch user roles separately
      const { data: userRoles, error: rolesError } = await supabase
        .from('user_roles')
        .select('*');

      if (rolesError) throw rolesError;

      // Fetch user settings separately
      const { data: userSettings, error: settingsError } = await supabase
        .from('user_settings')
        .select('*');

      if (settingsError) throw settingsError;

      // Fetch auth users to get emails
      const { data: { users }, error: usersError } = await supabase.auth.admin.listUsers();
      if (usersError) throw usersError;

      const authUsers = users as AuthUser[];

      // Combine the data
      return profiles.map((profile) => {
        const userRole = userRoles.find(r => r.user_id === profile.id);
        const userSetting = userSettings.find(s => s.user_id === profile.id);
        
        return {
          id: profile.id,
          email: authUsers.find(u => u.id === profile.id)?.email || '',
          firstName: profile.first_name,
          lastName: profile.last_name,
          cheslinPhoneNumber: userSetting?.cheslin_phone_number || null,
          webhookUrl: userSetting?.webhook_url || null,
          role: userRole?.role || 'user',
          createdAt: profile.updated_at || new Date().toISOString()
        };
      }) as UserData[];
    }
  });

  const updateUserMutation = useMutation({
    mutationFn: async ({ userId, phoneNumber, webhookUrl }: { userId: string, phoneNumber?: string, webhookUrl?: string }) => {
      const updateData: { cheslin_phone_number?: string, webhook_url?: string } = {};
      if (phoneNumber !== undefined) updateData.cheslin_phone_number = phoneNumber;
      if (webhookUrl !== undefined) updateData.webhook_url = webhookUrl;

      const { error } = await supabase
        .from('user_settings')
        .update(updateData)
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

  const handleUpdateWebhook = (userId: string, webhookUrl: string) => {
    updateUserMutation.mutate({ userId, webhookUrl });
  };

  if (isLoading) {
    return <div className="p-8">Loading...</div>;
  }

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">User Management</h1>
      <div className="space-y-4">
        {users?.map((user) => (
          <Collapsible
            key={user.id}
            open={expandedUser === user.id}
            onOpenChange={() => setExpandedUser(expandedUser === user.id ? null : user.id)}
          >
            <CollapsibleTrigger className="w-full">
              <div className="flex items-center justify-between p-4 bg-white rounded-lg shadow hover:bg-slate-50">
                <div className="flex items-center gap-4">
                  <User className="h-5 w-5 text-slate-600" />
                  <div className="text-left">
                    <div className="font-medium">{user.email}</div>
                    <div className="text-sm text-slate-500">
                      {user.firstName} {user.lastName}
                    </div>
                  </div>
                </div>
                {expandedUser === user.id ? (
                  <ChevronUp className="h-5 w-5" />
                ) : (
                  <ChevronDown className="h-5 w-5" />
                )}
              </div>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <div className="mt-2 p-4 bg-slate-50 rounded-lg">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Cheslin Phone Number
                    </label>
                    <div className="flex gap-2">
                      <Input
                        type="text"
                        defaultValue={user.cheslinPhoneNumber || ''}
                        onChange={(e) => {
                          const newValue = e.target.value;
                          handleUpdatePhone(user.id, newValue);
                        }}
                        placeholder="Enter phone number"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Webhook URL
                    </label>
                    <div className="flex gap-2">
                      <Input
                        type="url"
                        defaultValue={user.webhookUrl || ''}
                        onChange={(e) => {
                          const newValue = e.target.value;
                          handleUpdateWebhook(user.id, newValue);
                        }}
                        placeholder="https://your-webhook-url.com/endpoint"
                      />
                    </div>
                    <p className="mt-1 text-sm text-slate-500">
                      Call information will be sent to this webhook URL in real-time.
                    </p>
                  </div>
                  <div className="text-sm text-slate-500">
                    <div>Role: {user.role}</div>
                    <div>Created: {new Date(user.createdAt).toLocaleDateString()}</div>
                  </div>
                </div>
              </div>
            </CollapsibleContent>
          </Collapsible>
        ))}
      </div>
    </div>
  );
}
