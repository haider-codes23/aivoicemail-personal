
import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Link } from "react-router-dom";
import { useAISettings } from "@/hooks/useAISettings";
import { StandardAICard } from "@/components/ai-config/StandardAICard";
import { NormalVoicemailCard } from "@/components/ai-config/NormalVoicemailCard";
import { AdvancedAICard } from "@/components/ai-config/AdvancedAICard";
import { ConfigTabs } from "@/components/ai-config/ConfigTabs";
import { toast } from "sonner";

interface KeyValuePair {
  key: string;
  value: string;
}

interface UserSettings {
  cheslin_phone_number: string;
  is_paused: boolean;
  basic_capabilities_greeting: string;
  basic_capabilities_prompt: string;
  booking_service_description: string;
  booking_required_info: string;
  booking_opening_hours: string;
  booking_notification_phone: string;
  booking_notification_email: string;
  support_key_value_pairs: KeyValuePair[] | null;
  support_files_paths: string[] | null;
  simple_ai_prompt: string;
  pathway_id: string | null;
  basic_knowledgebase_id: string | null;
  knowledgebase_text: string | null;
}

export default function AIConfig() {
  const { user } = useAuth();
  const [selectedTab, setSelectedTab] = useState("standard");
  const [activeSystem, setActiveSystem] = useState<"standard" | "normal" | null>(null);
  const { handleToggleAI, isLoading, isPaused } = useAISettings();

  const { data: userSettings, refetch: refetchSettings } = useQuery({
    queryKey: ['userSettings'],
    queryFn: async () => {
      try {
        const { data, error } = await supabase
          .from('user_settings')
          .select(`
            cheslin_phone_number,
            is_paused,
            basic_capabilities_greeting,
            basic_capabilities_prompt,
            simple_ai_prompt,
            booking_service_description,
            booking_required_info,
            booking_opening_hours,
            booking_notification_phone,
            booking_notification_email,
            support_key_value_pairs,
            support_files_paths,
            pathway_id,
            basic_knowledgebase_id,
            knowledgebase_text
          `)
          .eq('user_id', user?.id)
          .single();

        if (error) throw error;

        const keyValuePairs = data.support_key_value_pairs
          ? Object.entries(data.support_key_value_pairs as Record<string, string>).map(
              ([key, value]) => ({ key, value })
            )
          : null;

        return {
          ...data,
          support_key_value_pairs: keyValuePairs,
          support_files_paths: data.support_files_paths as string[] | null,
          booking_notification_phone: data.booking_notification_phone || "",
          booking_notification_email: data.booking_notification_email || "",
          simple_ai_prompt: data.simple_ai_prompt || "",
          pathway_id: data.pathway_id,
          basic_knowledgebase_id: data.basic_knowledgebase_id,
          knowledgebase_text: data.knowledgebase_text
        };
      } catch (error) {
        console.error("Error fetching user settings:", error);
        // Return a default empty settings object to prevent UI errors
        return {
          cheslin_phone_number: "",
          is_paused: false,
          basic_capabilities_greeting: "",
          basic_capabilities_prompt: "",
          booking_service_description: "",
          booking_required_info: "",
          booking_opening_hours: "",
          booking_notification_phone: "",
          booking_notification_email: "",
          support_key_value_pairs: null,
          support_files_paths: null,
          simple_ai_prompt: "",
          pathway_id: null,
          basic_knowledgebase_id: null,
          knowledgebase_text: null
        } as UserSettings;
      }
    },
    enabled: !!user?.id
  });

  // Update active system and selected tab based on isPaused
  useEffect(() => {
    const system = isPaused ? "normal" : "standard";
    setActiveSystem(system);
    setSelectedTab(system);
  }, [isPaused]);

  const hasPhoneNumber = !!userSettings?.cheslin_phone_number;
  
  const handleTabChange = (value: string) => {
    if (!hasPhoneNumber) {
      toast.error("Please set up your Cheslin voicemail number first to access these settings");
      return;
    }
    setSelectedTab(value);
  };

  const handleStandardActivation = async () => {
    if (!hasPhoneNumber) {
      toast.error("Please set up your Cheslin voicemail number first to access these settings");
      return;
    }
    await handleToggleAI();
  };

  const handleNormalActivation = () => {
    if (!hasPhoneNumber) {
      toast.error("Please set up your Cheslin voicemail number first to access these settings");
      return;
    }
    setActiveSystem("normal");
    setSelectedTab("normal");
  };

  return (
    <main className="flex-1 w-full md:ml-64 p-2 md:p-8 mt-14 md:mt-0 bg-white">
      <div className="max-w-4xl mx-auto space-y-3 md:space-y-8">
        <div className="md:mb-8 px-2">
          <h1 className="text-lg md:text-2xl font-bold text-slate-900">Settings</h1>
          <p className="text-sm md:text-base text-slate-600">Customize your AI assistant's behavior</p>
        </div>

        {!hasPhoneNumber && (
          <div className="px-2 mb-4">
            <p className="text-sm text-slate-600 mb-2">
              To use these settings, first{" "}
              <Link to="/dashboard/account" className="font-medium text-primary hover:underline">
                set up your Cheslin voicemail number
              </Link>
              .
            </p>
            <p className="text-sm text-slate-600">
              Below you can preview the configuration options that will be available once your number is set up.
            </p>
          </div>
        )}

        <div className="px-2">
          <ConfigTabs
            selectedTab={selectedTab}
            activeSystem={activeSystem}
            onTabChange={handleTabChange}
            disabled={!hasPhoneNumber}
          />

          <div className={`${selectedTab === "normal" ? "block" : "hidden"}`}>
            <NormalVoicemailCard
              isActive={activeSystem === "normal"}
              onActivate={handleNormalActivation}
              disabled={!hasPhoneNumber}
            />
          </div>

          <div className={`${selectedTab === "standard" ? "block" : "hidden"}`}>
            <StandardAICard
              isActive={activeSystem === "standard"}
              userSettings={userSettings}
              userId={user?.id || ""}
              onActivate={handleStandardActivation}
              onUpdateSettings={refetchSettings}
              disabled={!hasPhoneNumber}
            />
          </div>

          <div className={`${selectedTab === "advanced" ? "block" : "hidden"}`}>
            <AdvancedAICard disabled={!hasPhoneNumber} />
          </div>
        </div>
      </div>
    </main>
  );
}
