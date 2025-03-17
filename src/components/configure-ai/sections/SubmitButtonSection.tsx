
import React from "react";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";

interface SubmitButtonSectionProps {
  isSubmitting: boolean;
}

const SubmitButtonSection: React.FC<SubmitButtonSectionProps> = ({
  isSubmitting,
}) => {
  return (
    <Button 
      type="submit" 
      className="w-full py-6 text-lg bg-violet-600 hover:bg-violet-700"
      disabled={isSubmitting}
    >
      {isSubmitting ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Configuring your AI...
        </>
      ) : (
        "Test Your Configured AI"
      )}
    </Button>
  );
};

export default SubmitButtonSection;
