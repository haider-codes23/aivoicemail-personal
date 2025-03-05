
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";

interface AdvancedAICardProps {
  isActive?: boolean;
  onActivate?: () => void;
  disabled?: boolean;
}

export function AdvancedAICard({ isActive = false, onActivate, disabled = false }: AdvancedAICardProps) {
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);

  const handleBookCall = () => {
    // Redirect to the booking page
    window.location.href = "/booking";
    toast.success("Redirecting to book your expert onboarding call");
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
          
          {/* CRM Integration Logos */}
          <div className="pt-3 pb-2">
            <p className="text-sm font-medium text-slate-700 mb-3">
              Integrates with your favorite CRM systems:
            </p>
            <div className="flex justify-center space-x-4 py-3">
              <div className="flex items-center justify-center bg-white p-3 rounded-lg shadow-sm border border-gray-100 w-24 h-20">
                <img 
                  src="/lovable-uploads/7e983b9a-c453-43a4-b697-db0cb1c61817.png" 
                  alt="Salesforce" 
                  className="h-10 object-contain"
                />
              </div>
              <div className="flex items-center justify-center bg-white p-3 rounded-lg shadow-sm border border-gray-100 w-24 h-20">
                <img 
                  src="/lovable-uploads/5406db72-11fb-46dd-9eea-d1d6393d1ddf.png" 
                  alt="HubSpot" 
                  className="h-10 object-contain"
                />
              </div>
              <div className="flex items-center justify-center bg-white p-3 rounded-lg shadow-sm border border-gray-100 w-24 h-20">
                <img 
                  src="/lovable-uploads/bd944d47-2029-427b-baed-3daa32cfef22.png" 
                  alt="Zoho" 
                  className="h-8 object-contain"
                />
              </div>
            </div>
          </div>
          
          <div className="pt-2">
            {isActive ? (
              <>
                <Button
                  variant="secondary"
                  className="w-full transition-all duration-200 translate-x-2"
                  disabled={true}
                >
                  Advanced AI Active
                </Button>
                <p className="text-sm text-green-600 mt-2 pl-1">
                  Your system is now using our advanced AI capabilities
                </p>
              </>
            ) : (
              <Button
                onClick={handleBookCall}
                disabled={isLoading || disabled}
                className="w-full transition-all duration-200"
              >
                {isLoading ? "Loading..." : "Book Expert Onboarding Call"}
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
