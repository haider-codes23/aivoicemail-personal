
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ExternalLink } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { createBlandAIKnowledgebase } from "@/components/ai-config/services/knowledgeBaseService";
import { useCallUsage } from "@/hooks/useCallUsage";

export default function CheslinNumberCard() {
  const { user } = useAuth();
  const [isUpdating, setIsUpdating] = useState(false);
  const { callUsage, isLoading: isLoadingUsage } = useCallUsage();

  const { data: userSettings, refetch: refetchSettings } = useQuery({
    queryKey: ['userSettings'],
    queryFn: async () => {
      if (!user?.id) return null;
      
      const { data, error } = await supabase
        .from('user_settings')
        .select('cheslin_phone_number, pathway_id, normal_voicemail_id, basic_knowledgebase_id')
        .eq('user_id', user.id)
        .single();

      if (error) {
        console.error('Error fetching user settings:', error);
        return null;
      }
      return data;
    },
    enabled: !!user?.id
  });

  const handleBookCall = async () => {
    if (!user?.id) {
      toast.error("Please log in first");
      return;
    }

    if (!userSettings?.cheslin_phone_number) {
      window.open('https://cal.com/cheslin/30min', '_blank');
      return;
    }

    setIsUpdating(true);
    try {
      console.log('Starting setup process...');
      
      // Create pathway
      console.log('Creating pathway...');
      const pathwayResponse = await supabase.functions.invoke('create-pathway', {
        body: {
          phone_number: userSettings.cheslin_phone_number,
          user_id: user.id
        }
      });

      if (pathwayResponse.error) {
        console.error('Pathway creation failed:', pathwayResponse.error);
        throw pathwayResponse.error;
      }
      console.log('Pathway created successfully:', pathwayResponse.data);

      // Create knowledgebase using our service function
      try {
        console.log('Creating knowledgebase...');
        const knowledgebaseResult = await createBlandAIKnowledgebase(
          userSettings.cheslin_phone_number,
          user.id
        );
        
        console.log('Knowledgebase created successfully:', knowledgebaseResult);
      } catch (knowledgebaseError) {
        console.error('Exception during knowledgebase creation:', knowledgebaseError);
        // Continue execution even if knowledgebase creation fails
        // This ensures the pathway creation isn't lost
        toast.error("Knowledgebase setup failed, but pathway was created");
      }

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
    <Card>
      <CardHeader className="p-3 md:p-6">
        <CardTitle className="text-base md:text-xl">Cheslin Voicemail Number</CardTitle>
      </CardHeader>
      <CardContent className="p-3 md:p-6">
        {!userSettings ? (
          <div className="text-sm text-slate-600">Loading settings...</div>
        ) : !userSettings.cheslin_phone_number ? (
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
        ) : (
          <div className="space-y-4">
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
            
            {/* Monthly Usage Stats */}
            <div className="space-y-2">
              <h3 className="text-xs md:text-sm font-medium">Current Month Usage</h3>
              <div className="rounded-md bg-slate-50 p-3">
                {isLoadingUsage ? (
                  <p className="text-xs text-slate-500">Loading usage data...</p>
                ) : (
                  <div className="flex items-center justify-between">
                    <span className="text-xs md:text-sm text-slate-700">Total Call Time</span>
                    <span className="text-xs md:text-sm font-medium">{callUsage.formattedUsage}</span>
                  </div>
                )}
              </div>
              <p className="text-[10px] md:text-xs text-slate-500">
                Usage resets on the 1st of each month at 12:00 AM
              </p>
            </div>
            
            {/* Only show Complete Setup button if ALL required fields are missing */}
            {!userSettings.pathway_id && !userSettings.normal_voicemail_id && !userSettings.basic_knowledgebase_id && (
              <Button
                onClick={handleBookCall}
                disabled={isUpdating}
                className="w-full md:w-auto text-xs md:text-sm h-8 md:h-10"
              >
                {isUpdating ? "Setting up..." : "Complete Setup"}
              </Button>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
