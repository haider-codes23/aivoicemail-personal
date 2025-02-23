
import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { QueryObserverResult, RefetchOptions } from "@tanstack/react-query";
import { KeyValuePairInput } from "./KeyValuePairInput";
import { FileUpload } from "./FileUpload";

interface KeyValuePair {
  key: string;
  value: string;
}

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

  const handleUpdate = async () => {
    setIsUpdating(true);
    try {
      // Upload new files
      const newFilesPaths = [...existingFiles];
      
      for (const file of files) {
        const fileName = `${userId}/${crypto.randomUUID()}-${file.name}`;
        const { error: uploadError } = await supabase.storage
          .from('support-files')
          .upload(fileName, file);

        if (uploadError) throw uploadError;
        newFilesPaths.push(fileName);
      }

      // Convert keyValuePairs to a format compatible with JSONB
      const keyValuePairsObject = Object.fromEntries(
        keyValuePairs.map(pair => [pair.key, pair.value])
      );

      // Update user settings
      const { error } = await supabase
        .from('user_settings')
        .update({
          support_key_value_pairs: keyValuePairsObject,
          support_files_paths: newFilesPaths
        })
        .eq('user_id', userId);

      if (error) throw error;
      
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
