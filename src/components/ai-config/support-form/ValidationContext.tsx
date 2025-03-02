
import { createContext, useContext, useState, ReactNode } from 'react';

export interface FormErrors {
  keyValuePairs?: string;
}

interface ValidationContextType {
  errors: FormErrors;
  setErrors: React.Dispatch<React.SetStateAction<FormErrors>>;
  validateForm: (keyValuePairs: Array<{ key: string; value: string }>) => boolean;
}

const ValidationContext = createContext<ValidationContextType | undefined>(undefined);

export function ValidationProvider({ children }: { children: ReactNode }) {
  const [errors, setErrors] = useState<FormErrors>({});

  const validateForm = (keyValuePairs: Array<{ key: string; value: string }>) => {
    const newErrors: FormErrors = {};

    // Check if all key-value pairs have non-empty keys and values
    const hasEmptyPairs = keyValuePairs.some(pair => !pair.key?.trim() || !pair.value?.trim());
    
    if (keyValuePairs.length === 0 || hasEmptyPairs) {
      newErrors.keyValuePairs = "At least one complete key-value pair is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  return (
    <ValidationContext.Provider value={{ errors, setErrors, validateForm }}>
      {children}
    </ValidationContext.Provider>
  );
}

export function useValidation() {
  const context = useContext(ValidationContext);
  if (context === undefined) {
    throw new Error('useValidation must be used within a ValidationProvider');
  }
  return context;
}
