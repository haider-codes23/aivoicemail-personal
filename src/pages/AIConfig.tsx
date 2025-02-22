import { useState } from "react";
import Sidebar from "@/components/dashboard/Sidebar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AIStatus } from "@/components/ai-config/AIStatus";
import { VoiceLanguageSettings } from "@/components/ai-config/VoiceLanguageSettings";
import { GreetingVariables } from "@/components/ai-config/GreetingVariables";

interface CustomVariable {
  key: string;
  value: string;
}

export default function AIConfig() {
  const [voice, setVoice] = useState("Sarah");
  const [language, setLanguage] = useState("English");
  const [greeting, setGreeting] = useState("Hello, thank you for calling %COMPANY_NAME%. How can I help you today?");
  const [companyName, setCompanyName] = useState("");
  const [customVariables, setCustomVariables] = useState<CustomVariable[]>([]);

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-slate-50">
      <Sidebar />
      <main className="flex-1 w-full md:ml-64 p-4 md:p-8">
        <div className="max-w-4xl mx-auto">
          <div className="mb-6 md:mb-8">
            <h1 className="text-xl md:text-2xl font-bold text-slate-900">AI Configuration</h1>
            <p className="text-slate-600">Customize your AI assistant's behavior</p>
          </div>

          <AIStatus />

          <div className="space-y-4 md:space-y-6">
            <VoiceLanguageSettings
              voice={voice}
              setVoice={setVoice}
              language={language}
              setLanguage={setLanguage}
            />

            <GreetingVariables
              greeting={greeting}
              setGreeting={setGreeting}
              companyName={companyName}
              setCompanyName={setCompanyName}
              customVariables={customVariables}
              setCustomVariables={setCustomVariables}
            />

            <Card>
              <CardHeader>
                <CardTitle>Expert Configuration Help</CardTitle>
                <CardDescription>Get personalized help setting up your AI</CardDescription>
              </CardHeader>
              <CardContent>
                <Button
                  className="w-full"
                  onClick={() => window.open("https://cal.com/tom-bizzell/15min", "_blank")}
                >
                  Book a Guided Reconfiguration with an Expert
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
