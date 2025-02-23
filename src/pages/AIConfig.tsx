
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import Sidebar from "@/components/dashboard/Sidebar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
          ) : (
            <div className="px-2">
              <Tabs defaultValue="normal" className="w-full">
                <TabsList className="grid w-full grid-cols-1 md:grid-cols-3 gap-2 md:gap-0 mb-4">
                  <TabsTrigger value="normal" className="text-xs md:text-sm whitespace-normal md:whitespace-nowrap px-2 py-1.5 md:px-3">
                    Normal Voicemail System
                  </TabsTrigger>
                  <TabsTrigger value="standard" className="text-xs md:text-sm whitespace-normal md:whitespace-nowrap px-2 py-1.5 md:px-3">
                    Standard AI Agent
                  </TabsTrigger>
                  <TabsTrigger value="advanced" className="text-xs md:text-sm whitespace-normal md:whitespace-nowrap px-2 py-1.5 md:px-3">
                    Advanced AI Agent
                  </TabsTrigger>
                </TabsList>
                
                <TabsContent value="normal" className="mt-0">
                  <Card>
                    <CardHeader className="p-4 md:p-6">
                      <CardTitle className="text-lg md:text-xl">Normal Voicemail System</CardTitle>
                      <CardDescription className="text-xs md:text-sm">
                        Configure your standard voicemail settings
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="p-4 md:p-6 pt-0">
                      <AIStatus />
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="standard" className="mt-0">
                  <Card>
                    <CardHeader className="p-4 md:p-6">
                      <CardTitle className="text-lg md:text-xl">Standard AI Agent</CardTitle>
                      <CardDescription className="text-xs md:text-sm">
                        Configure your standard AI agent settings
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="p-4 md:p-6 pt-0">
                      {/* Content for Standard AI Agent will be added later */}
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="advanced" className="mt-0">
                  <Card>
                    <CardHeader className="p-4 md:p-6">
                      <CardTitle className="text-lg md:text-xl">Advanced AI Agent</CardTitle>
                      <CardDescription className="text-xs md:text-sm">
                        Get expert help with advanced AI configuration
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="p-4 md:p-6 pt-0">
                      <Button
                        className="w-full text-xs md:text-sm"
                        onClick={() => window.open("https://cal.com/cheslin/15min", "_blank")}
                      >
                        Book a Guided Reconfiguration
                      </Button>
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
