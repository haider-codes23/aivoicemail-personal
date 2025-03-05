
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

interface AdvancedAICardProps {
  isActive?: boolean;
  onActivate?: () => void;
  disabled?: boolean;
}

export function AdvancedAICard({ isActive = false, onActivate, disabled = false }: AdvancedAICardProps) {
  const { user } = useAuth();
  const [isActivating, setIsActivating] = useState(false);

  const handleActivate = async () => {
    if (!user) {
      toast.error("Please log in first");
      return;
    }

    setIsActivating(true);
    try {
      // Update user settings to enable advanced AI
      const { error } = await supabase
        .from('user_settings')
        .update({ is_advanced_ai: true })
        .eq('user_id', user.id);

      if (error) throw error;
      
      toast.success("Advanced AI activated successfully");
      
      // Call the onActivate handler if provided
      if (onActivate) {
        onActivate();
      }
    } catch (error) {
      console.error('Error activating Advanced AI:', error);
      toast.error("Failed to activate Advanced AI");
    } finally {
      setIsActivating(false);
    }
  };

  return (
    <Card>
      <CardHeader className="p-4 md:p-6">
        <CardTitle className="text-lg md:text-xl">Advanced AI Agent</CardTitle>
        <CardDescription className="text-xs md:text-sm">
          Experience our most powerful AI capabilities
        </CardDescription>
      </CardHeader>
      <CardContent className="p-4 md:p-6 pt-0 space-y-6">
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            Advanced AI unlocks enhanced conversational abilities with greater context awareness and specialized knowledge.
          </p>
          
          <ul className="list-disc list-inside text-sm text-slate-600 space-y-2">
            <li>More sophisticated conversation handling</li>
            <li>Better understanding of complex requests</li>
            <li>Expanded knowledge base capabilities</li>
            <li>Improved caller experience</li>
          </ul>
          
          <div className="pt-2">
            <Button
              onClick={handleActivate}
              disabled={isActivating || disabled || isActive}
              variant={isActive ? "secondary" : "default"}
              className={`w-full transition-all duration-200 ${
                isActive ? "translate-x-2" : ""
              }`}
            >
              {isActivating ? "Activating..." : isActive ? "Advanced AI Active" : "Activate Advanced AI"}
            </Button>
            
            {isActive && (
              <p className="text-sm text-green-600 mt-2 pl-1">
                Your system is now using our advanced AI capabilities
              </p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
