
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
import { Skeleton } from "@/components/ui/skeleton";
import { useNavigate } from 'react-router-dom';

export default function CheslinNumberCard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isUpdating, setIsUpdating] = useState(false);

  const { data: userSettings, refetch: refetchSettings, isLoading } = useQuery({
    queryKey: ['userSettings', user?.id],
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

  // Show skeleton while loading
  if (isLoading) {
    return (
      <Card>
        <CardHeader className="p-3 md:p-6">
          <Skeleton className="h-6 w-48" />
        </CardHeader>
        <CardContent className="p-3 md:p-6 space-y-4">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-8 w-full md:w-1/3" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="p-3 md:p-6">
        <CardTitle className="text-base md:text-xl">ääni Voicemail Number</CardTitle>
      </CardHeader>
      <CardContent className="p-3 md:p-6">
        {!userSettings ? (
          <div className="text-sm text-slate-600">Loading settings...</div>
        ) : !userSettings.cheslin_phone_number ? (
          <div className="space-y-3">
            <p className="text-xs md:text-sm text-slate-600">
              You haven't set up your ääni voicemail number yet. Get help from an expert to set it up.
            </p>
            <Button 
              onClick={() => navigate('/booking')}
              className="w-full md:w-auto text-xs md:text-sm h-8 md:h-10 bg-primary text-white"
            >
              Get your number set up by an expert
              <ExternalLink className="ml-2 h-3 w-3 md:h-4 md:w-4" />
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-xs md:text-sm font-medium">
                Your ääni Number
              </label>
              <Input
                value={userSettings.cheslin_phone_number}
                disabled
                className="text-xs md:text-sm h-8 md:h-10"
              />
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
