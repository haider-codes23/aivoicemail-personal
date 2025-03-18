
import React from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { PhoneCall, ArrowRight, Loader2 } from "lucide-react";

interface TestCallButtonsProps {
  handleTestCall: () => Promise<void>;
  isLoading: boolean;
  isCallingApi: boolean;
  configData: any | null;
}

const TestCallButtons: React.FC<TestCallButtonsProps> = ({ 
  handleTestCall, 
  isLoading, 
  isCallingApi,
  configData 
}) => {
  const navigate = useNavigate();
  
  return (
    <div className="flex flex-col sm:flex-row justify-center gap-4 mt-4">
      <Button 
        onClick={handleTestCall} 
        className="bg-green-600 hover:bg-green-700 group" 
        disabled={isLoading || !configData}
      >
        {isCallingApi ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Dispatching call...
          </>
        ) : (
          <>
            <PhoneCall className="mr-2 h-4 w-4 group-hover:animate-pulse" />
            Dispatch a test call to your phone
          </>
        )}
      </Button>
      
      <Button onClick={() => navigate("/dashboard")} className="bg-violet-600 hover:bg-violet-700 group">
        Go to your dashboard to set up the full version
        <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
      </Button>
    </div>
  );
};

export default TestCallButtons;
