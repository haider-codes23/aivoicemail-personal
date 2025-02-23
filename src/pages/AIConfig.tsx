
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import Sidebar from "@/components/dashboard/Sidebar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AIStatus } from "@/components/ai-config/AIStatus";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Link } from "react-router-dom";

export default function AIConfig() {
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
    }
  });

  const hasPhoneNumber = !!userSettings?.cheslin_phone_number;

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-white">
      <Sidebar />
      <main className="flex-1 w-full md:ml-64 p-2 md:p-8 mt-14 md:mt-0 bg-white">
        <div className="max-w-4xl mx-auto space-y-3 md:space-y-8">
          <div className="md:mb-8 px-2">
            <h1 className="text-lg md:text-2xl font-bold text-slate-900">Settings</h1>
            <p className="text-sm md:text-base text-slate-600">Customize your AI assistant's behavior</p>
          </div>

          {!hasPhoneNumber ? (
            <Alert className="mb-3 md:mb-6 mx-2 bg-violet-50 border-violet-200">
              <AlertDescription className="text-xs md:text-base text-violet-800">
                To configure your AI assistant, first{" "}
                <Link to="/dashboard/account" className="font-medium underline hover:text-violet-900">
                  set up your Cheslin voicemail number
                </Link>
                . This will activate your AI assistant and enable these settings.
              </AlertDescription>
            </Alert>
          ) : <AIStatus />}

          <div className={hasPhoneNumber ? "" : "opacity-50 pointer-events-none"}>
            <div className="grid gap-3 md:gap-6 px-2">
              <Card className="md:shadow-lg">
                <CardHeader className="p-3 md:p-6">
                  <CardTitle className="text-base md:text-xl">Expert Configuration Help</CardTitle>
                  <CardDescription className="text-xs md:text-sm">Get personalized help setting up your AI</CardDescription>
                </CardHeader>
                <CardContent className="p-3 md:p-6">
                  <Button
                    className="w-full text-xs md:text-sm"
                    onClick={() => window.open("https://cal.com/cheslin/15min", "_blank")}
                  >
                    Book a Guided Reconfiguration
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
