
import { useState, useEffect } from "react";
import { CardContent } from "@/components/ui/card";
import { KeyValuePairInput } from "../KeyValuePairInput";
import { FileUpload } from "../FileUpload";
import { FormActions } from "./FormActions";
import { useValidation } from "./ValidationContext";
import { KeyValuePair, removeFileFromStorage } from "../services/knowledgeBaseService";
import { QueryObserverResult, RefetchOptions } from "@tanstack/react-query";
import { toast } from "sonner";

interface UserSettings {
  cheslin_phone_number: string;
  is_paused: boolean;
  basic_capabilities_greeting: string;
  basic_capabilities_prompt: string;
  booking_service_description: string;
  booking_required_info: string;
  booking_opening_hours: string;
  booking_notification_phone: string;
  booking_notification_email: string;
  support_key_value_pairs: KeyValuePair[] | null;
  support_files_paths: string[] | null;
  knowledgebase_text: string | null;
  basic_knowledgebase_id: string | null;
}

interface CustomerSupportFormContentProps {
  initialKeyValuePairs: KeyValuePair[] | null;
  initialFilesPaths: string[] | null;
  userId: string;
  onUpdate: (options?: RefetchOptions | undefined) => Promise<QueryObserverResult<UserSettings, Error>>;
  disabled?: boolean;
}

export function CustomerSupportFormContent({
  initialKeyValuePairs,
  initialFilesPaths,
  userId,
  onUpdate,
  disabled
}: CustomerSupportFormContentProps) {
  const [keyValuePairs, setKeyValuePairs] = useState<KeyValuePair[]>(initialKeyValuePairs || []);
  const [files, setFiles] = useState<File[]>([]);
  const [isUpdating, setIsUpdating] = useState(false);
  const [existingFiles, setExistingFiles] = useState<string[]>(initialFilesPaths || []);
  const { errors } = useValidation();

  useEffect(() => {
    if (!initialKeyValuePairs?.length) {
      setKeyValuePairs([{ key: "What are your business hours?", value: "We are open Monday to Friday, 9 AM to 5 PM" }]);
    } else {
      setKeyValuePairs(initialKeyValuePairs);
    }
    setExistingFiles(initialFilesPaths || []);
  }, [initialKeyValuePairs, initialFilesPaths]);

  const addKeyValuePair = () => {
    setKeyValuePairs([...keyValuePairs, { key: "", value: "" }]);
  };

  const removeKeyValuePair = (index: number) => {
    if (keyValuePairs.length === 1) {
      toast.error("You must have at least one key-value pair");
      return;
    }
    setKeyValuePairs(keyValuePairs.filter((_, i) => i !== index));
  };

  const updateKeyValuePair = (index: number, field: 'key' | 'value', value: string) => {
    const newPairs = [...keyValuePairs];
    newPairs[index] = { ...newPairs[index], [field]: value };
    setKeyValuePairs(newPairs);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFiles(Array.from(e.target.files));
    }
  };

  const removeSelectedFile = (index: number) => {
    setFiles(files.filter((_, i) => i !== index));
  };

  const removeExistingFile = async (index: number) => {
    if (disabled || isUpdating) return;
    
    setIsUpdating(true);
    try {
      const fileToRemove = existingFiles[index];
      const updatedFiles = await removeFileFromStorage(fileToRemove, existingFiles);
      
      toast.success("File removed successfully");
      setExistingFiles(updatedFiles);
      await onUpdate();
    } catch (error) {
      console.error('Error removing file:', error);
      toast.error("Failed to remove file");
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <CardContent className="p-4 space-y-6">
      <div className={errors.keyValuePairs ? "border-red-500 p-4 rounded-md border" : ""}>
        <KeyValuePairInput
          keyValuePairs={keyValuePairs}
          onAdd={addKeyValuePair}
          onRemove={removeKeyValuePair}
          onUpdate={updateKeyValuePair}
          disabled={disabled}
        />
        
        {errors.keyValuePairs && (
          <p className="text-red-500 text-xs mt-2">{errors.keyValuePairs}</p>
        )}
      </div>

      <div className="hidden">
        <FileUpload
          onFileChange={handleFileChange}
          files={files}
          existingFiles={existingFiles}
          onRemoveFile={removeSelectedFile}
          onRemoveExistingFile={removeExistingFile}
          disabled={disabled}
        />
      </div>

      <FormActions
        keyValuePairs={keyValuePairs}
        files={files}
        existingFiles={existingFiles}
        userId={userId}
        onUpdate={onUpdate}
        disabled={disabled}
        setFiles={setFiles}
      />
    </CardContent>
  );
}
