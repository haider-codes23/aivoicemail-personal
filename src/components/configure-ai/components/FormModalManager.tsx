
import React from "react";
import CreateAccountModal from "../CreateAccountModal";
import TestCallMessage from "../TestCallMessage";
import { FormData } from "../utils/formValidation";

interface FormModalManagerProps {
  showAccountModal: boolean;
  showTestCallMessage: boolean;
  onModalClose: () => void;
  onAccountCreationComplete: () => void;
}

const FormModalManager: React.FC<FormModalManagerProps> = ({
  showAccountModal,
  showTestCallMessage,
  onModalClose,
  onAccountCreationComplete
}) => {
  return (
    <>
      <CreateAccountModal 
        isOpen={showAccountModal} 
        onClose={onModalClose}
        onComplete={onAccountCreationComplete}
      />
      
      {showTestCallMessage && <TestCallMessage />}
    </>
  );
};

export default FormModalManager;
