
import React, { useState, useEffect } from "react";
import { Phone } from "lucide-react";
import { motion } from "framer-motion";
import { useTestCall } from "./hooks/useTestCall";
import TestCallHeader from "./TestCallHeader";
import TestCallButtons from "./TestCallButtons";
import ErrorDisplay from "./ErrorDisplay";
import LoadingIndicator from "./LoadingIndicator";
import ConfigurationWarning from "./ConfigurationWarning";

const TestCallMessage: React.FC = () => {
  const {
    configData,
    errorMessage,
    isLoading,
    isCallingApi,
    isFetchingConfig,
    handleTestCall
  } = useTestCall();

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }} 
      animate={{ opacity: 1, y: 0 }} 
      transition={{ duration: 0.5 }} 
      className="mt-8 bg-violet-50 border border-violet-200 rounded-lg p-6 text-center"
    >
      <TestCallHeader />
      
      {errorMessage && <ErrorDisplay message={errorMessage} />}
      
      {isFetchingConfig ? (
        <LoadingIndicator message="Loading your configuration..." />
      ) : (
        <>
          <TestCallButtons 
            handleTestCall={handleTestCall}
            isLoading={isLoading} 
            isCallingApi={isCallingApi}
            configData={configData}
          />
          
          {!configData && (
            <ConfigurationWarning 
              message="No configuration found. Please complete the form above to configure your AI before testing."
            />
          )}
          
          {configData && !configData.phone_number && (
            <ConfigurationWarning 
              message="Before you can test: No phone number found in your configuration. Please go back and add your phone number to the configuration form."
            />
          )}
        </>
      )}
    </motion.div>
  );
};

export default TestCallMessage;
