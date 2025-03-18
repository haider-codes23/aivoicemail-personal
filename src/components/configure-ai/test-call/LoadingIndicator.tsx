
import React from "react";
import { Loader2 } from "lucide-react";

interface LoadingIndicatorProps {
  message: string;
}

const LoadingIndicator: React.FC<LoadingIndicatorProps> = ({ message }) => {
  return (
    <div className="flex justify-center items-center p-4">
      <Loader2 className="h-5 w-5 animate-spin text-violet-600 mr-2" />
      <span className="text-violet-600">{message}</span>
    </div>
  );
};

export default LoadingIndicator;
