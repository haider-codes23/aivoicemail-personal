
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
          <div className="pt-2 pb-1">
            <p className="text-xs font-medium text-slate-700 mb-2">
              Integrates with your favorite CRM systems:
            </p>
            <div className="grid grid-cols-2 gap-2 px-2">
              <div className="flex items-center justify-center bg-white p-1.5 rounded-md shadow-sm border border-gray-100 aspect-[4/3]">
                <img 
                  src="/lovable-uploads/3a5059f9-7718-4187-a506-dd90a21f8730.png" 
                  alt="OpenTable" 
                  className="h-6 object-contain"
                />
              </div>
              <div className="flex items-center justify-center bg-white p-1.5 rounded-md shadow-sm border border-gray-100 aspect-[4/3]">
                <img 
                  src="/lovable-uploads/015e66ef-02d5-4482-9f52-07936b88f0e6.png" 
                  alt="HubSpot" 
                  className="h-6 object-contain"
                />
              </div>
              <div className="flex items-center justify-center bg-white p-1.5 rounded-md shadow-sm border border-gray-100 aspect-[4/3]">
                <img 
                  src="/lovable-uploads/cae02891-984b-4cb9-b369-63f2fd26cadf.png" 
                  alt="CargoWise" 
                  className="h-7 object-contain"
                />
              </div>
              <div className="flex items-center justify-center bg-white p-1.5 rounded-md shadow-sm border border-gray-100 aspect-[4/3]">
                <span className="text-[10px] text-slate-600 font-medium">and many more...</span>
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

