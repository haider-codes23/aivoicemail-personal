
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { RefreshCw } from "lucide-react";

export function HttpExtensionSetup() {
  const [isLoading, setIsLoading] = useState(false);
  const [setupComplete, setSetupComplete] = useState(false);
  const { toast } = useToast();

  const handleSetupHttpExtension = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("update-http-extension");
      
      if (error) {
        console.error("Error setting up HTTP extension:", error);
        toast({
          title: "Error",
          description: error.message || "Failed to setup HTTP extension",
          variant: "destructive",
        });
        return;
      }
      
      console.log("HTTP extension setup response:", data);
      toast({
        title: "Success",
        description: "HTTP extension and triggers have been configured successfully",
      });
      
      setSetupComplete(true);
    } catch (error) {
      console.error("Error setting up HTTP extension:", error);
      toast({
        title: "Error",
        description: "Failed to setup HTTP extension",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="mb-8 p-4 bg-white rounded-lg shadow">
      {setupComplete ? (
        <Alert className="bg-green-50 border-green-200">
          <AlertTitle>HTTP Extension Setup Complete</AlertTitle>
          <AlertDescription>
            The HTTP extension and related triggers have been correctly configured.
            SMS notifications and call reporting to Stripe should now work properly.
          </AlertDescription>
        </Alert>
      ) : (
        <>
          <div className="flex items-center gap-2 mb-2">
            <RefreshCw className="h-5 w-5 text-slate-600" />
            <h2 className="text-lg font-semibold">Fix HTTP Extension</h2>
          </div>
          <p className="text-sm text-slate-600 mb-4">
            The HTTP extension needed for SMS notifications and Stripe reporting is not properly 
            configured. Click the button below to fix it.
          </p>
          <Button 
            onClick={handleSetupHttpExtension} 
            disabled={isLoading}
            className="bg-blue-600 hover:bg-blue-700"
          >
            {isLoading ? "Setting up..." : "Setup HTTP Extension"}
          </Button>
        </>
      )}
    </div>
  );
}
