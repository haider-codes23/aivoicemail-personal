
import { useConfigData } from "./useConfigData";
import { useTestCallExecution } from "./useTestCallExecution";

export const useTestCall = () => {
  const {
    configData,
    setConfigData,
    isFetchingConfig,
    attemptedFetch,
    errorMessage,
    setErrorMessage
  } = useConfigData();

  const {
    isLoading,
    isCallingApi,
    handleTestCall
  } = useTestCallExecution(configData, setErrorMessage);

  return {
    configData,
    errorMessage,
    isLoading,
    isCallingApi,
    isFetchingConfig,
    attemptedFetch,
    handleTestCall
  };
};
