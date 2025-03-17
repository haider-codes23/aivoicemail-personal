
import React from "react";
import { motion } from "framer-motion";
import { CheckIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

const SuccessMessage = () => {
  const navigate = useNavigate();
  
  return (
    <div className="bg-green-50 border border-green-200 rounded-lg p-8 text-center">
      <div className="mx-auto w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mb-4">
        <CheckIcon className="w-6 h-6 text-green-600" />
      </div>
      <h2 className="text-xl font-semibold text-green-800 mb-2">Configuration Complete!</h2>
      <p className="text-green-700 mb-4">
        Your AI voicemail replacement has been configured successfully. Our team will review your information and contact you shortly.
      </p>
      <Button onClick={() => navigate("/")} variant="outline" className="mt-2">
        Return to Homepage
      </Button>
    </div>
  );
};

export default SuccessMessage;
