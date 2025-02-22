
import Sidebar from "@/components/dashboard/Sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, X } from "lucide-react";
import { useState, useEffect } from "react";
import { Switch } from "@/components/ui/switch";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface CustomVariable {
  key: string;
  value: string;
}

interface UserSettings {
  cheslin_phone_number: string | null;
  pathway_id: string | null;
}

const DEFAULT_PATHWAY_ID = "c066af12-e958-4d9d-b12b-449e421577fe";

export default function AIConfig() {
  const { user } = useAuth();
  const [voice, setVoice] = useState("Sarah");
  const [language, setLanguage] = useState("English");
  const [greeting, setGreeting] = useState("Hello, thank you for calling %COMPANY_NAME%. How can I help you today?");
  const [companyName, setCompanyName] = useState("");
  const [customVariables, setCustomVariables] = useState<CustomVariable[]>([]);
  const [isPaused, setIsPaused] = useState(false);
  const [userSettings, setUserSettings] = useState<UserSettings | null>(null);

  useEffect(() => {
    if (user) {
      loadUserSettings();
    }
  }, [user]);

  const loadUserSettings = async () => {
    const { data, error } = await supabase
      .from('user_settings')
      .select('cheslin_phone_number, pathway_id')
      .eq('user_id', user?.id)
      .single();

    if (error) {
      console.error('Error loading user settings:', error);
      return;
    }

    setUserSettings(data as UserSettings);
    setIsPaused(data.pathway_id === null);
  };

  const handleToggleAI = async () => {
    if (!userSettings?.cheslin_phone_number) {
      toast.error("No phone number configured");
      return;
    }

    try {
      // Get the Bland AI API key from Supabase secrets
      const { data: secrets, error: secretError } = await supabase
        .from('secrets')
        .select('value')
        .eq('name', 'BLAND_AI_API_KEY')
        .single();

      if (secretError || !secrets) {
        throw new Error('Could not retrieve API key');
      }

      const apiKey = secrets.value;
      const newPathwayId = !isPaused ? null : (userSettings.pathway_id || DEFAULT_PATHWAY_ID);

      // Make the Bland AI API call
      const response = await fetch(`https://api.bland.ai/v1/inbound/${userSettings.cheslin_phone_number}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'authorization': apiKey
        },
        body: JSON.stringify({
          pathway_id: newPathwayId
        })
      });

      if (!response.ok) {
        throw new Error('Failed to update AI status');
      }

      // Update the user settings in Supabase
      const { error: updateError } = await supabase
        .from('user_settings')
        .update({ pathway_id: newPathwayId })
        .eq('user_id', user?.id);

      if (updateError) {
        throw new Error('Failed to update user settings');
      }

      setIsPaused(!isPaused);
      toast.success(isPaused ? "AI Assistant enabled" : "AI Assistant paused");
    } catch (error) {
      console.error('Error:', error);
      toast.error("Failed to update AI status");
    }
  };

  const handleAddVariable = () => {
    setCustomVariables([...customVariables, { key: "", value: "" }]);
  };

  const handleRemoveVariable = (index: number) => {
    setCustomVariables(customVariables.filter((_, i) => i !== index));
  };

  const handleVariableChange = (index: number, field: "key" | "value", value: string) => {
    const updatedVariables = [...customVariables];
    updatedVariables[index][field] = value;
    setCustomVariables(updatedVariables);
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />
      
      <main className="flex-1 ml-64 p-8">
        <div className="max-w-4xl">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-slate-900">AI Configuration</h1>
            <p className="text-slate-600">Customize your AI assistant's behavior</p>
          </div>

          <Card className="mb-6">
            <CardHeader>
              <CardTitle>AI Assistant Status</CardTitle>
              <CardDescription>
                Message bank message transcriptions can be found in your dashboard
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center space-x-4">
                <Switch
                  checked={!isPaused}
                  onCheckedChange={() => handleToggleAI()}
                />
                <div>
                  <p className="font-medium">
                    {isPaused ? 'AI Assistant Paused' : 'AI Assistant Active'}
                  </p>
                  <p className="text-sm text-slate-500">
                    {isPaused 
                      ? 'Using normal message bank system' 
                      : 'AI is handling your calls'}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Voice & Language</CardTitle>
                <CardDescription>Configure how your AI assistant speaks</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Voice</label>
                  <Select value={voice} onValueChange={setVoice}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a voice" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Sarah">Sarah (Female)</SelectItem>
                      <SelectItem value="Daniel">Daniel (Male)</SelectItem>
                      <SelectItem value="Emily">Emily (Female)</SelectItem>
                      <SelectItem value="James">James (Male)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Language</label>
                  <Select value={language} onValueChange={setLanguage}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a language" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="English">English</SelectItem>
                      <SelectItem value="Spanish">Spanish</SelectItem>
                      <SelectItem value="French">French</SelectItem>
                      <SelectItem value="German">German</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Greeting & Variables</CardTitle>
                <CardDescription>Customize the AI's greeting and variables</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Opening Greeting</label>
                  <Input
                    value={greeting}
                    onChange={(e) => setGreeting(e.target.value)}
                    placeholder="Enter greeting message"
                  />
                  <p className="text-sm text-slate-500">Use %VARIABLE_NAME% to include variables</p>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Company Name</label>
                  <Input
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="Enter company name"
                  />
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium">Custom Variables</label>
                    <Button variant="outline" size="sm" onClick={handleAddVariable}>
                      <Plus className="h-4 w-4 mr-2" />
                      Add Variable
                    </Button>
                  </div>
                  
                  <div className="space-y-3">
                    {customVariables.map((variable, index) => (
                      <div key={index} className="flex gap-2">
                        <Input
                          value={variable.key}
                          onChange={(e) => handleVariableChange(index, "key", e.target.value)}
                          placeholder="Variable name"
                          className="flex-1"
                        />
                        <Input
                          value={variable.value}
                          onChange={(e) => handleVariableChange(index, "value", e.target.value)}
                          placeholder="Value"
                          className="flex-1"
                        />
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleRemoveVariable(index)}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>

                <Button type="submit" className="w-full">
                  Save Changes
                </Button>
              </CardContent>
            </Card>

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
