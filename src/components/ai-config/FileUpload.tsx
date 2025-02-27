
import { Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface FileUploadProps {
  onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  files: File[];
  existingFiles: string[];
  disabled?: boolean;
  onRemoveFile?: (index: number) => void;
  onRemoveExistingFile?: (index: number) => void;
}

export function FileUpload({ 
  onFileChange, 
  files, 
  existingFiles, 
  disabled,
  onRemoveFile,
  onRemoveExistingFile
}: FileUploadProps) {
  return (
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
                onChange={onFileChange}
                accept=".pdf,.txt,.csv"
                disabled={disabled}
              />
            </label>
            <p className="pl-1">or drag and drop</p>
          </div>
          <p className="text-xs text-gray-500">
            PDF, TXT or CSV up to 10MB each
          </p>
        </div>
      </div>
      {files.length > 0 && (
        <div className="mt-2">
          <p className="text-sm text-gray-500">Selected files:</p>
          <ul className="mt-1 text-sm text-gray-500">
            {files.map((file, index) => (
              <li key={index} className="flex items-center justify-between">
                <span>{file.name}</span>
                {onRemoveFile && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => onRemoveFile(index)}
                    className="text-red-500 hover:text-red-700 p-1 h-auto"
                    disabled={disabled}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
      {existingFiles.length > 0 && (
        <div className="mt-2">
          <p className="text-sm text-gray-500">Existing files:</p>
          <ul className="mt-1 text-sm text-gray-500">
            {existingFiles.map((filePath, index) => (
              <li key={index} className="flex items-center justify-between">
                <span>{filePath.split('/').pop()}</span>
                {onRemoveExistingFile && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => onRemoveExistingFile(index)}
                    className="text-red-500 hover:text-red-700 p-1 h-auto"
                    disabled={disabled}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
