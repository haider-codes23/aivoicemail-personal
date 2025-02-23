
import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Plus, Minus, Upload } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { QueryObserverResult, RefetchOptions } from "@tanstack/react-query";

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
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-gray-700">
              Key-Value pairs of information (Best for Facts e.g. email address of business: example@gmail.com)
            </label>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={addKeyValuePair}
              className="ml-2"
              disabled={disabled}
            >
              <Plus className="h-4 w-4" />
              Add Pair
            </Button>
          </div>
          
          <div className="space-y-3">
            {keyValuePairs.map((pair, index) => (
              <div key={index} className="flex gap-2 items-start">
                <Input
                  placeholder="Key"
                  value={pair.key}
                  onChange={(e) => updateKeyValuePair(index, 'key', e.target.value)}
                  className="flex-1"
                  disabled={disabled}
                />
                <Input
                  placeholder="Value"
                  value={pair.value}
                  onChange={(e) => updateKeyValuePair(index, 'value', e.target.value)}
                  className="flex-1"
                  disabled={disabled}
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => removeKeyValuePair(index)}
                  className="flex-shrink-0"
                  disabled={disabled}
                >
                  <Minus className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">
            Files the AI can search to find the answer
          </label>
          <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md">
            <div className="space-y-1 text-center">
              <Upload className="mx-auto h-12 w-12 text-gray-400" />
              <div className="flex text-sm text-gray-600">
                <label htmlFor="file-upload" className={`relative cursor-pointer bg-white rounded-md font-medium text-primary hover:text-primary/90 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-primary ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}>
                  <span>Upload files</span>
                  <input
                    id="file-upload"
                    name="file-upload"
                    type="file"
                    className="sr-only"
                    multiple
                    onChange={handleFileChange}
                    accept=".pdf,.txt,.docx,.csv"
                    disabled={disabled}
                  />
                </label>
                <p className="pl-1">or drag and drop</p>
              </div>
              <p className="text-xs text-gray-500">
                PDF, TXT, DOCX, CSV up to 10MB each
              </p>
            </div>
          </div>
          {files.length > 0 && (
            <div className="mt-2">
              <p className="text-sm text-gray-500">Selected files:</p>
              <ul className="mt-1 text-sm text-gray-500">
                {files.map((file, index) => (
                  <li key={index}>{file.name}</li>
                ))}
              </ul>
            </div>
          )}
          {existingFiles.length > 0 && (
            <div className="mt-2">
              <p className="text-sm text-gray-500">Existing files:</p>
              <ul className="mt-1 text-sm text-gray-500">
                {existingFiles.map((filePath, index) => (
                  <li key={index}>{filePath.split('/').pop()}</li>
                ))}
              </ul>
            </div>
          )}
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
