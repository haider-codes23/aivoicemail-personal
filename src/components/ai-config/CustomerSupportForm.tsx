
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
  removeFileFromStorage
} from "./services/knowledgeBaseService";

interface UserSettings {
  cheslin_phone_number: string;
  is_paused: boolean;
  basic_capabilities_greeting: string;
  basic_capabilities_prompt: string;
  booking_service_description: string;
  booking_required_info: string;
  booking_opening_hours: string;
  support_key_value_pairs: KeyValuePair[] | null;
  support_files_paths: string[] | null;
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

  useEffect(() => {
    setKeyValuePairs(initialKeyValuePairs || []);
    setExistingFiles(initialFilesPaths || []);
  }, [initialKeyValuePairs, initialFilesPaths]);

  const addKeyValuePair = () => {
    setKeyValuePairs([...keyValuePairs, { key: "", value: "" }]);
  };

  const removeKeyValuePair = (index: number) => {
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
      
      // Get content from remaining files
      const existingFileContents = await getExistingFilesContent(updatedFiles);
      
      // Format key-value pairs as text
      const keyValueText = formatKeyValuePairs(keyValuePairs);
      
      // Generate the combined knowledge base text
      const knowledgebaseText = generateKnowledgeBaseText(existingFileContents, keyValueText);
      
      // Update user settings with new data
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
    setIsUpdating(true);
    try {
      // Process new files
      const { fileContents: newFileContents, filePaths: newFilePaths } = 
        await processFiles(files, userId);
      
      // Get content from existing files
      const existingFileContents = await getExistingFilesContent(existingFiles);
      
      // Combine all file contents
      const allFileContents = [...existingFileContents, ...newFileContents];
      
      // Format key-value pairs as text
      const keyValueText = formatKeyValuePairs(keyValuePairs);
      
      // Generate the combined knowledge base text
      const knowledgebaseText = generateKnowledgeBaseText(allFileContents, keyValueText);
      
      // Update user settings with new data
      await updateUserSettings(
        userId,
        keyValuePairs,
        [...existingFiles, ...newFilePaths],
        knowledgebaseText
      );
      
      setFiles([]);
      toast.success("Customer support settings updated successfully");
      await onUpdate();
    } catch (error) {
      console.error('Error updating customer support settings:', error);
      toast.error("Failed to update customer support settings");
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <Card className="mt-4">
      <CardContent className="p-4 space-y-6">
        <KeyValuePairInput
          keyValuePairs={keyValuePairs}
          onAdd={addKeyValuePair}
          onRemove={removeKeyValuePair}
          onUpdate={updateKeyValuePair}
          disabled={disabled}
        />

        <FileUpload
          onFileChange={handleFileChange}
          files={files}
          existingFiles={existingFiles}
          onRemoveFile={removeSelectedFile}
          onRemoveExistingFile={removeExistingFile}
          disabled={disabled}
        />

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
