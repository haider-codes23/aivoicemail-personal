
import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { QueryObserverResult, RefetchOptions } from "@tanstack/react-query";
import { KeyValuePairInput } from "./KeyValuePairInput";
import { FileUpload } from "./FileUpload";
import { 
  KeyValuePair, 
  processFiles, 
  getExistingFilesContent, 
  formatKeyValuePairs, 
  generateKnowledgeBaseText, 
  updateUserSettings,
  removeFileFromStorage,
  updateBlandAIKnowledgebase
} from "./services/knowledgeBaseService";
import { supabase } from "@/integrations/supabase/client";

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
  simple_ai_prompt: string;
  pathway_id: string | null;
  basic_knowledgebase_id: string | null;
  knowledgebase_text: string | null;
}

interface CustomerSupportFormProps {
  keyValuePairs: KeyValuePair[] | null;
  filesPaths: string[] | null;
  userId: string;
  onUpdate: (options?: RefetchOptions | undefined) => Promise<QueryObserverResult<UserSettings, Error>>;
  disabled?: boolean;
}

export function CustomerSupportForm({ 
  keyValuePairs: initialKeyValuePairs,
  filesPaths: initialFilesPaths,
  userId, 
  onUpdate,
  disabled
}: CustomerSupportFormProps) {
  const [keyValuePairs, setKeyValuePairs] = useState<KeyValuePair[]>(initialKeyValuePairs || []);
  const [files, setFiles] = useState<File[]>([]);
  const [isUpdating, setIsUpdating] = useState(false);
  const [existingFiles, setExistingFiles] = useState<string[]>(initialFilesPaths || []);
  const [errors, setErrors] = useState<{
    keyValuePairs?: string;
  }>({});

  useEffect(() => {
    if (!initialKeyValuePairs?.length) {
      setKeyValuePairs([{ key: "What are your business hours?", value: "We are open Monday to Friday, 9 AM to 5 PM" }]);
    } else {
      setKeyValuePairs(initialKeyValuePairs);
    }
    setExistingFiles(initialFilesPaths || []);
  }, [initialKeyValuePairs, initialFilesPaths]);

  const validateForm = () => {
    const newErrors: {
      keyValuePairs?: string;
    } = {};

    // Check if all key-value pairs have non-empty keys and values
    const hasEmptyPairs = keyValuePairs.some(pair => !pair.key.trim() || !pair.value.trim());
    
    if (keyValuePairs.length === 0 || hasEmptyPairs) {
      newErrors.keyValuePairs = "At least one complete key-value pair is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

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
      
      const existingFileContents = await getExistingFilesContent(updatedFiles);
      const keyValueText = formatKeyValuePairs(keyValuePairs);
      const knowledgebaseText = generateKnowledgeBaseText(existingFileContents, keyValueText);
      
      await updateUserSettings(
        userId,
        keyValuePairs,
        updatedFiles,
        knowledgebaseText
      );
      
      setExistingFiles(updatedFiles);
      toast.success("File removed successfully");
      await onUpdate();
    } catch (error) {
      console.error('Error removing file:', error);
      toast.error("Failed to remove file");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleUpdate = async () => {
    if (!validateForm()) {
      toast.error("Please fill in all required fields");
      return;
    }

    setIsUpdating(true);
    try {
      const { fileContents: newFileContents, filePaths: newFilePaths } = 
        await processFiles(files, userId);
      
      const existingFileContents = await getExistingFilesContent(existingFiles);
      const allFileContents = [...existingFileContents, ...newFileContents];
      const keyValueText = formatKeyValuePairs(keyValuePairs);
      const knowledgebaseText = generateKnowledgeBaseText(allFileContents, keyValueText);
      
      await updateUserSettings(
        userId,
        keyValuePairs,
        [...existingFiles, ...newFilePaths],
        knowledgebaseText
      );
      
      const { data: userSettings, error: settingsError } = await supabase
        .from('user_settings')
        .select('cheslin_phone_number, basic_knowledgebase_id')
        .eq('user_id', userId)
        .single();
      
      if (settingsError) {
        console.error('Error fetching user settings:', settingsError);
        throw new Error('Failed to fetch user settings');
      }
      
      if (userSettings?.basic_knowledgebase_id && knowledgebaseText) {
        await updateBlandAIKnowledgebase(
          userSettings.basic_knowledgebase_id,
          userSettings.cheslin_phone_number,
          knowledgebaseText
        );
      }
      
      setFiles([]);
      toast.success("Settings updated successfully");
      await onUpdate();
    } catch (error) {
      console.error('Error updating settings:', error);
      toast.error("Failed to update settings");
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <Card className="mt-4">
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

        <Button
          onClick={handleUpdate}
          disabled={isUpdating || disabled}
          className="w-full"
        >
          {isUpdating ? "Updating..." : "Update Details"}
        </Button>
      </CardContent>
    </Card>
  );
}
