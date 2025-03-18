
import React from "react";
import { AlertCircle } from "lucide-react";

interface ConfigurationWarningProps {
  message: string;
}

const ConfigurationWarning: React.FC<ConfigurationWarningProps> = ({ message }) => {
  return (
    <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-md text-amber-800 flex items-start">
      <AlertCircle className="w-5 h-5 mr-2 mt-0.5 flex-shrink-0" />
      <div className="text-sm text-left">
        {message}
      </div>
    </div>
  );
};

export default ConfigurationWarning;
