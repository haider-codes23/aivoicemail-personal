
import { useAuth } from "@/contexts/AuthContext";
import Sidebar from "@/components/dashboard/Sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useState } from "react";
import { LogOut, ExternalLink } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export default function Account() {
  const { user, signOut } = useAuth();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");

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
    }
  });
  
  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />
      
      <main className="flex-1 ml-64 p-8">
        <div className="max-w-2xl">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-slate-900">Account Settings</h1>
            <p className="text-slate-600">Manage your account details</p>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Personal Information</CardTitle>
              </CardHeader>
              <CardContent>
                <form className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium" htmlFor="firstName">
                        First Name
                      </label>
                      <Input
                        id="firstName"
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        placeholder="Enter your first name"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium" htmlFor="lastName">
                        Last Name
                      </label>
                      <Input
                        id="lastName"
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        placeholder="Enter your last name"
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm font-medium" htmlFor="email">
                      Email
                    </label>
                    <Input
                      id="email"
                      value={user?.email || ""}
                      disabled
                    />
                  </div>

                  <div className="flex justify-between items-center gap-4">
                    <Button type="submit">
                      Save Changes
                    </Button>
                    
                    <Button 
                      variant="outline" 
                      type="button"
                      onClick={signOut}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                      <LogOut className="mr-2 h-4 w-4" />
                      Sign Out
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Cheslin Voicemail Number</CardTitle>
              </CardHeader>
              <CardContent>
                {userSettings?.cheslin_phone_number ? (
                  <div className="space-y-2">
                    <label className="text-sm font-medium">
                      Your Cheslin Number
                    </label>
                    <Input
                      value={userSettings.cheslin_phone_number}
                      disabled
                    />
                  </div>
                ) : (
                  <div className="space-y-4">
                    <p className="text-slate-600">
                      You haven't set up your Cheslin voicemail number yet. Get help from an expert to set it up.
                    </p>
                    <Button 
                      onClick={() => window.open('https://cal.com/tom-bizzell/30min', '_blank')}
                      className="w-full sm:w-auto"
                    >
                      Get your number set up by an expert
                      <ExternalLink className="ml-2 h-4 w-4" />
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
