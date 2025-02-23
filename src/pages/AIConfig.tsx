
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import Sidebar from "@/components/dashboard/Sidebar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AIStatus } from "@/components/ai-config/AIStatus";
import { VoiceLanguageSettings } from "@/components/ai-config/VoiceLanguageSettings";
import { GreetingVariables } from "@/components/ai-config/GreetingVariables";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Link } from "react-router-dom";

interface CustomVariable {
  key: string;
  value: string;
}

export default function AIConfig() {
  const { user } = useAuth();
  const [voice, setVoice] = useState("Sarah");
  const [language, setLanguage] = useState("English");
  const [greeting, setGreeting] = useState("Hello, thank you for calling %COMPANY_NAME%. How can I help you today?");
  const [companyName, setCompanyName] = useState("");
  const [customVariables, setCustomVariables] = useState<CustomVariable[]>([]);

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
    <div className="flex flex-col md:flex-row min-h-screen bg-slate-50">
      <Sidebar />
      <main className="flex-1 w-full md:ml-64 p-4 md:p-8 mt-14 md:mt-0">
        <div className="max-w-4xl mx-auto space-y-4 md:space-y-8">
          <div className="md:mb-8">
            <h1 className="text-lg md:text-2xl font-bold text-slate-900">AI Configuration</h1>
            <p className="text-sm md:text-base text-slate-600">Customize your AI assistant's behavior</p>
          </div>

          {!hasPhoneNumber ? (
            <Alert className="mb-4 md:mb-6 bg-violet-50 border-violet-200">
              <AlertDescription className="text-sm md:text-base text-violet-800">
                To configure your AI assistant, first{" "}
                <Link to="/dashboard/account" className="font-medium underline hover:text-violet-900">
                  set up your Cheslin voicemail number
                </Link>
                . This will activate your AI assistant and enable these settings.
              </AlertDescription>
            </Alert>
          ) : <AIStatus />}

          <div className={hasPhoneNumber ? "" : "opacity-50 pointer-events-none"}>
            <div className="grid gap-4 md:gap-6">
              <Card className="md:shadow-lg">
                <CardHeader className="p-4 md:p-6">
                  <CardTitle className="text-lg md:text-xl">Voice & Language</CardTitle>
                  <CardDescription className="text-sm">Configure how your AI assistant speaks</CardDescription>
                </CardHeader>
                <CardContent className="p-4 md:p-6">
                  <VoiceLanguageSettings
                    voice={voice}
                    setVoice={setVoice}
                    language={language}
                    setLanguage={setLanguage}
                  />
                </CardContent>
              </Card>

              <Card className="md:shadow-lg">
                <CardHeader className="p-4 md:p-6">
                  <CardTitle className="text-lg md:text-xl">Greeting & Variables</CardTitle>
                  <CardDescription className="text-sm">Customize the AI's greeting message</CardDescription>
                </CardHeader>
                <CardContent className="p-4 md:p-6">
                  <GreetingVariables
                    greeting={greeting}
                    setGreeting={setGreeting}
                    companyName={companyName}
                    setCompanyName={setCompanyName}
                    customVariables={customVariables}
                    setCustomVariables={setCustomVariables}
                  />
                </CardContent>
              </Card>

              <Card className="md:shadow-lg">
                <CardHeader className="p-4 md:p-6">
                  <CardTitle className="text-lg md:text-xl">Expert Configuration Help</CardTitle>
                  <CardDescription className="text-sm">Get personalized help setting up your AI</CardDescription>
                </CardHeader>
                <CardContent className="p-4 md:p-6">
                  <Button
                    className="w-full text-sm md:text-base"
                    onClick={() => window.open("https://cal.com/cheslin/15min", "_blank")}
                  >
                    Book a Guided Reconfiguration with an Expert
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
