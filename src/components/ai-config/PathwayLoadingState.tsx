
import React from 'react';
import { Loader } from 'lucide-react';

interface PathwayLoadingStateProps {
  loading: boolean;
  error: string | null;
  debugInfo: any | null;
  onRetry: () => void;
}

const PathwayLoadingState: React.FC<PathwayLoadingStateProps> = ({ 
  loading, 
  error, 
  debugInfo, 
  onRetry 
}) => {
  if (loading) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <Loader className="h-8 w-8 animate-spin text-blue-500" />
        <span className="ml-2 text-sm text-slate-600">Loading pathway...</span>
      </div>
    );
  }
  
  if (error) {
    return (
      <div className="flex h-full w-full items-center justify-center flex-col p-4">
        <p className="text-red-500 text-sm">{error}</p>
        {debugInfo && (
          <div className="mt-2 p-2 bg-gray-50 rounded text-xs text-left max-h-40 overflow-auto w-full">
            <p className="font-semibold">Debug Info:</p>
            {debugInfo.error && <p className="text-red-500">Error: {debugInfo.error}</p>}
            {debugInfo.details && <p>Details: {debugInfo.details}</p>}
          </div>
        )}
        <button 
          onClick={onRetry} 
          className="mt-4 px-3 py-1 bg-slate-100 hover:bg-slate-200 rounded-md text-sm"
        >
          Retry
        </button>
      </div>
    );
  }
  
  return null;
};

export default PathwayLoadingState;
