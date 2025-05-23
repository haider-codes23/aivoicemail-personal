
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { QueryObserverResult, RefetchOptions } from "@tanstack/react-query";
import { useValidation } from "./ValidationContext";
import { 
  KeyValuePair, 
  processFiles, 
  getExistingFilesContent, 
  formatKeyValuePairs, 
  generateKnowledgeBaseText, 
  updateUserSettings,
  updateBlandAIKnowledgebase
} from "../services/knowledgeBaseService";
import { supabase } from "@/integrations/supabase/client";
import { UserSettings } from "@/types/ai-config";

interface FormActionsProps {
  keyValuePairs: KeyValuePair[];
  files: File[];
  existingFiles: string[];
  userId: string;
  onUpdate: (options?: RefetchOptions | undefined) => Promise<QueryObserverResult<UserSettings, Error>>;
  disabled?: boolean;
  setFiles: React.Dispatch<React.SetStateAction<File[]>>;
}

export function FormActions({ 
  keyValuePairs, 
  files, 
  existingFiles, 
  userId, 
  onUpdate, 
  disabled,
  setFiles
}: FormActionsProps) {
  const [isUpdating, setIsUpdating] = useState(false);
  const { validateForm } = useValidation();

  const handleUpdate = async () => {
    if (!validateForm(keyValuePairs)) {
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
    <Button
      onClick={handleUpdate}
      disabled={isUpdating || disabled}
      className="w-full"
    >
      {isUpdating ? "Updating..." : "Update Details"}
    </Button>
  );
}
