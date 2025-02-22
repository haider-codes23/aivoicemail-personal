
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
import { ChevronDown, ChevronUp, User, Link } from "lucide-react";

interface AuthUser {
  id: string;
  email: string;
}

export default function Admin() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [expandedUser, setExpandedUser] = useState<string | null>(null);

  const { data: webhookUrl } = useQuery({
    queryKey: ['webhookUrl'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('secrets')
        .select('value')
        .eq('name', 'WEBHOOK_URL')
        .single();

      if (error) throw error;
      return data?.value;
    }
  });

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
          role: userRole?.role || 'user',
          createdAt: profile.updated_at || new Date().toISOString()
        };
      }) as UserData[];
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
    return <div className="p-8">Loading...</div>;
  }

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">User Management</h1>
      
      {/* Webhook URL Section */}
      <div className="mb-8 p-4 bg-white rounded-lg shadow">
        <div className="flex items-center gap-2 mb-2">
          <Link className="h-5 w-5 text-slate-600" />
          <h2 className="text-lg font-semibold">System Webhook URL</h2>
        </div>
        <p className="text-sm text-slate-600 mb-2">
          This URL receives all webhook calls and stores them in the database.
        </p>
        <code className="block p-3 bg-slate-50 rounded border text-sm font-mono break-all">
          {webhookUrl || 'Loading...'}
        </code>
      </div>

      {/* Users List */}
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
