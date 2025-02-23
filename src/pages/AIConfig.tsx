import { useState, useEffect } from "react";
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
import { motion } from "framer-motion";
import { useAISettings } from "@/hooks/useAISettings";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { CheckCircle2 } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export default function AIConfig() {
  const { user } = useAuth();
  const [selectedTab, setSelectedTab] = useState("standard");
  const [activeSystem, setActiveSystem] = useState<"standard" | "normal" | null>(null);
  const { handleToggleAI, isLoading, isPaused } = useAISettings();
  const [isUpdating, setIsUpdating] = useState(false);
  const [greeting, setGreeting] = useState("");
  const [prompt, setPrompt] = useState("");
  const [isUpdatingBasicCapabilities, setIsUpdatingBasicCapabilities] = useState(false);

  const { data: userSettings, refetch: refetchSettings } = useQuery({
    queryKey: ['userSettings'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('user_settings')
        .select('cheslin_phone_number, is_paused, basic_capabilities_greeting, basic_capabilities_prompt')
        .eq('user_id', user?.id)
        .single();

      if (error) throw error;
      return data;
    }
  });

  useEffect(() => {
    if (userSettings) {
      setGreeting(userSettings.basic_capabilities_greeting || "");
      setPrompt(userSettings.basic_capabilities_prompt || "");
    }
  }, [userSettings]);

  useEffect(() => {
    if (userSettings?.is_paused !== undefined) {
      const initialSystem = userSettings.is_paused ? "normal" : "standard";
      setActiveSystem(initialSystem);
      setSelectedTab(initialSystem);
    }
  }, [userSettings?.is_paused]);

  const hasPhoneNumber = !!userSettings?.cheslin_phone_number;
  
  const handleTabChange = (value: string) => {
    setSelectedTab(value);
  };

  const handleStandardActivation = async () => {
    console.log('Standard AI activation clicked');
    setIsUpdating(true);
    try {
      await handleToggleAI();
      setActiveSystem("standard");
      setSelectedTab("standard");
      toast.success("Standard AI Agent enabled");
    } catch (error) {
      console.error('Error activating Standard AI:', error);
      toast.error("Failed to activate Standard AI Agent");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleNormalActivation = () => {
    setActiveSystem("normal");
    setSelectedTab("normal");
  };

  const handleUpdateBasicCapabilities = async () => {
    if (!user) return;
    
    setIsUpdatingBasicCapabilities(true);
    try {
      const { error } = await supabase
        .from('user_settings')
        .update({
          basic_capabilities_greeting: greeting,
          basic_capabilities_prompt: prompt
        })
        .eq('user_id', user.id);

      if (error) throw error;
      
      toast.success("Basic capabilities updated successfully");
      await refetchSettings();
    } catch (error) {
      console.error('Error updating basic capabilities:', error);
      toast.error("Failed to update basic capabilities");
    } finally {
      setIsUpdatingBasicCapabilities(false);
    }
  };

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
              <div className="md:hidden mb-4">
                <Select value={selectedTab} onValueChange={handleTabChange}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select configuration type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="normal">Normal Voicemail System</SelectItem>
                    <SelectItem value="standard">Standard AI Agent</SelectItem>
                    <SelectItem value="advanced">Advanced AI Agent</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Tabs value={selectedTab} onValueChange={handleTabChange} className="w-full hidden md:block">
                <TabsList className="grid w-full grid-cols-3 gap-0 mb-4">
                  <TabsTrigger 
                    value="normal" 
                    className={`text-sm whitespace-nowrap px-3 ${activeSystem === "normal" ? "!bg-primary !text-white" : ""}`}
                  >
                    Normal Voicemail System
                  </TabsTrigger>
                  <TabsTrigger 
                    value="standard" 
                    className={`text-sm whitespace-nowrap px-3 ${activeSystem === "standard" ? "!bg-primary !text-white" : ""}`}
                  >
                    Standard AI Agent
                  </TabsTrigger>
                  <TabsTrigger value="advanced" className="text-sm whitespace-nowrap px-3">
                    Advanced AI Agent
                  </TabsTrigger>
                </TabsList>
              </Tabs>

              <div className={`${selectedTab === "normal" ? "block" : "hidden"}`}>
                <Card>
                  <CardHeader className="p-4 md:p-6">
                    <CardTitle className="text-lg md:text-xl">Normal Voicemail System</CardTitle>
                    <CardDescription className="text-xs md:text-sm">
                      Configure your standard voicemail settings
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="p-4 md:p-6 pt-0">
                    <AIStatus 
                      isActive={activeSystem === "normal"}
                      onActivate={handleNormalActivation}
                    />
                  </CardContent>
                </Card>
              </div>

              <div className={`${selectedTab === "standard" ? "block" : "hidden"}`}>
                <Card>
                  <CardHeader className="p-4 md:p-6">
                    <CardTitle className="text-lg md:text-xl">Standard AI Agent</CardTitle>
                    <CardDescription className="text-xs md:text-sm">
                      Configure your standard AI agent settings
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="p-4 md:p-6 pt-0 space-y-6">
                    <div className="mb-6">
                      <Accordion type="single" collapsible className="w-full">
                        <AccordionItem value="basic">
                          <AccordionTrigger className="hover:no-underline">
                            <div className="flex items-center space-x-2">
                              <CheckCircle2 className="h-5 w-5 text-primary" />
                              <span>Basic Capabilities</span>
                            </div>
                          </AccordionTrigger>
                          <AccordionContent>
                            <Card className="mt-4">
                              <CardContent className="p-4 space-y-4">
                                <div className="space-y-2">
                                  <label htmlFor="greeting" className="text-sm font-medium text-gray-700">
                                    Greeting
                                  </label>
                                  <Input
                                    id="greeting"
                                    placeholder="Enter a custom greeting"
                                    value={greeting}
                                    onChange={(e) => setGreeting(e.target.value)}
                                  />
                                </div>
                                <div className="space-y-2">
                                  <label htmlFor="prompt" className="text-sm font-medium text-gray-700">
                                    Simple Prompt
                                  </label>
                                  <Input
                                    id="prompt"
                                    placeholder="Enter a simple prompt"
                                    value={prompt}
                                    onChange={(e) => setPrompt(e.target.value)}
                                  />
                                </div>
                                <Button
                                  onClick={handleUpdateBasicCapabilities}
                                  disabled={isUpdatingBasicCapabilities}
                                  className="w-full"
                                >
                                  {isUpdatingBasicCapabilities ? "Updating..." : "Update details"}
                                </Button>
                              </CardContent>
                            </Card>
                          </AccordionContent>
                        </AccordionItem>
                        <AccordionItem value="bookings">
                          <AccordionTrigger className="hover:no-underline">
                            <div className="flex items-center space-x-2">
                              <CheckCircle2 className="h-5 w-5 text-primary" />
                              <span>Receive Bookings</span>
                            </div>
                          </AccordionTrigger>
                          <AccordionContent>
                            
                          </AccordionContent>
                        </AccordionItem>
                        <AccordionItem value="support">
                          <AccordionTrigger className="hover:no-underline">
                            <div className="flex items-center space-x-2">
                              <CheckCircle2 className="h-5 w-5 text-primary" />
                              <span>Give Customer Support</span>
                            </div>
                          </AccordionTrigger>
                          <AccordionContent>
                            
                          </AccordionContent>
                        </AccordionItem>
                      </Accordion>
                    </div>
                    <Button 
                      onClick={handleStandardActivation}
                      disabled={isUpdating}
                      className={`w-full transition-all duration-200 ${
                        activeSystem === "standard"
                          ? "bg-primary text-white translate-x-2" 
                          : "bg-secondary text-secondary-foreground"
                      }`}
                    >
                      {activeSystem === "standard" ? "Standard AI Agent Active" : "Switch to Standard AI Agent"}
                    </Button>
                    {isUpdating && (
                      <p className="text-sm text-slate-500 mt-2 pl-1">Updating status...</p>
                    )}
                  </CardContent>
                </Card>
              </div>

              <div className={`${selectedTab === "advanced" ? "block" : "hidden"}`}>
                <Card>
                  <CardHeader className="p-4 md:p-6">
                    <CardTitle className="text-lg md:text-xl">Advanced AI Agent</CardTitle>
                    <CardDescription className="text-xs md:text-sm">
                      Get expert help with advanced AI configuration
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="p-4 md:p-6 pt-0 space-y-6">
                    <div className="space-y-4">
                      <p className="text-sm text-slate-600">
                        Our AI assistant can integrate directly with your booking systems, automatically adding reservations and updating your CRM in real-time. We support major platforms including:
                      </p>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                        <motion.div whileHover={{ scale: 1.05 }} className="glass flex items-center justify-center p-4 rounded-xl">
                          <img src="/lovable-uploads/3a5059f9-7718-4187-a506-dd90a21f8730.png" alt="OpenTable Logo" className="h-8 w-auto object-contain" />
                        </motion.div>
                        <motion.div whileHover={{ scale: 1.05 }} className="glass flex items-center justify-center p-4 rounded-xl">
                          <img src="/lovable-uploads/015e66ef-02d5-4482-9f52-07936b88f0e6.png" alt="HubSpot Logo" className="h-8 w-auto object-contain" />
                        </motion.div>
                        <motion.div whileHover={{ scale: 1.05 }} className="glass flex items-center justify-center p-4 rounded-xl col-span-2 md:col-span-1">
                          <img src="/lovable-uploads/cae02891-984b-4cb9-b369-63f2fd26cadf.png" alt="CargoWise Logo" className="h-12 w-auto object-contain" />
                        </motion.div>
                      </div>
                    </div>
                    <Button
                      className="w-full text-xs md:text-sm"
                      onClick={() => window.open("https://cal.com/cheslin/15min", "_blank")}
                    >
                      Book a Guided Configuration
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
