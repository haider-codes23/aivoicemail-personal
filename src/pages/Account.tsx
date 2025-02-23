
import { useAuth } from "@/contexts/AuthContext";
import Sidebar from "@/components/dashboard/Sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useState } from "react";
import { LogOut, ExternalLink } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export default function Account() {
  const { user, signOut } = useAuth();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);

  const { data: userSettings, refetch: refetchSettings } = useQuery({
    queryKey: ['userSettings'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('user_settings')
        .select('cheslin_phone_number, pathway_id')
        .eq('user_id', user?.id)
        .single();

      if (error) {
        console.error('Error fetching user settings:', error);
        return null;
      }
      return data;
    },
    enabled: !!user?.id
  });

  console.log('Current user settings:', userSettings);

  const handleBookCall = async () => {
    if (!userSettings?.cheslin_phone_number) {
      window.open('https://cal.com/cheslin/30min', '_blank');
      return;
    }

    setIsUpdating(true);
    try {
      const { error } = await supabase.functions.invoke('create-pathway', {
        body: {
          phone_number: userSettings.cheslin_phone_number,
          user_id: user?.id
        }
      });

      if (error) throw error;

      await refetchSettings();
      toast.success("Phone number setup completed successfully");
    } catch (error) {
      console.error('Error setting up phone number:', error);
      toast.error("Failed to complete phone number setup");
    } finally {
      setIsUpdating(false);
    }
  };
  
  return (
    <div className="flex min-h-screen bg-white">
      <Sidebar />
      
      <main className="flex-1 md:ml-64 p-2 md:p-8 mt-14 md:mt-0 bg-white">
        <div className="max-w-2xl mx-auto">
          <div className="mb-4 md:mb-8 px-2">
            <h1 className="text-lg md:text-2xl font-bold text-slate-900">Account Settings</h1>
            <p className="text-xs md:text-base text-slate-600">Manage your account details</p>
          </div>

          <div className="space-y-3 md:space-y-6 px-2">
            <Card>
              <CardHeader className="p-3 md:p-6">
                <CardTitle className="text-base md:text-xl">Personal Information</CardTitle>
              </CardHeader>
              <CardContent className="p-3 md:p-6">
                <form className="space-y-3 md:space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
                    <div className="space-y-2">
                      <label className="text-xs md:text-sm font-medium" htmlFor="firstName">
                        First Name
                      </label>
                      <Input
                        id="firstName"
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        placeholder="Enter your first name"
                        className="text-xs md:text-sm h-8 md:h-10"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs md:text-sm font-medium" htmlFor="lastName">
                        Last Name
                      </label>
                      <Input
                        id="lastName"
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        placeholder="Enter your last name"
                        className="text-xs md:text-sm h-8 md:h-10"
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-xs md:text-sm font-medium" htmlFor="email">
                      Email
                    </label>
                    <Input
                      id="email"
                      value={user?.email || ""}
                      disabled
                      className="text-xs md:text-sm h-8 md:h-10"
                    />
                  </div>

                  <div className="flex flex-col md:flex-row justify-between items-stretch md:items-center gap-2 md:gap-4">
                    <Button 
                      type="submit"
                      className="text-xs md:text-sm h-8 md:h-10 w-full md:w-auto"
                    >
                      Save Changes
                    </Button>
                    
                    <Button 
                      variant="outline" 
                      type="button"
                      onClick={signOut}
                      className="text-xs md:text-sm h-8 md:h-10 w-full md:w-auto text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                      <LogOut className="mr-2 h-3 w-3 md:h-4 md:w-4" />
                      Sign Out
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="p-3 md:p-6">
                <CardTitle className="text-base md:text-xl">Cheslin Voicemail Number</CardTitle>
              </CardHeader>
              <CardContent className="p-3 md:p-6">
                {userSettings ? (
                  <div className="space-y-4">
                    {userSettings.cheslin_phone_number ? (
                      <>
                        <div className="space-y-2">
                          <label className="text-xs md:text-sm font-medium">
                            Your Cheslin Number
                          </label>
                          <Input
                            value={userSettings.cheslin_phone_number}
                            disabled
                            className="text-xs md:text-sm h-8 md:h-10"
                          />
                        </div>
                        {!userSettings.pathway_id && (
                          <Button
                            onClick={handleBookCall}
                            disabled={isUpdating}
                            className="w-full md:w-auto text-xs md:text-sm h-8 md:h-10"
                          >
                            {isUpdating ? "Setting up..." : "Complete Setup"}
                          </Button>
                        )}
                      </>
                    ) : (
                      <div className="space-y-3">
                        <p className="text-xs md:text-sm text-slate-600">
                          You haven't set up your Cheslin voicemail number yet. Get help from an expert to set it up.
                        </p>
                        <Button 
                          onClick={() => window.open('https://cal.com/cheslin/30min', '_blank')}
                          className="w-full md:w-auto text-xs md:text-sm h-8 md:h-10"
                        >
                          Get your number set up by an expert
                          <ExternalLink className="ml-2 h-3 w-3 md:h-4 md:w-4" />
                        </Button>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-sm text-slate-600">Loading settings...</div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
