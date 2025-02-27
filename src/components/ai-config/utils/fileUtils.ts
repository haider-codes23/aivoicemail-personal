
import { supabase } from "@/integrations/supabase/client";

export interface FileContent {
  fileName: string;
  content: string;
}

// Function to extract text from a File object
export const extractFileContent = async (file: File): Promise<FileContent> => {
  try {
    const text = await file.text();
    return {
      fileName: file.name,
      content: text
    };
  } catch (error) {
    console.error(`Error extracting text from ${file.name}:`, error);
    return {
      fileName: file.name,
      content: `Error extracting text from ${file.name}`
    };
  }
};

// Function to upload a file to Supabase storage
export const uploadFile = async (file: File, userId: string): Promise<string> => {
  const fileName = `${userId}/${crypto.randomUUID()}-${file.name}`;
  const { error } = await supabase.storage
    .from('support-files')
    .upload(fileName, file);

  if (error) throw error;
  return fileName;
};

// Function to download and extract text from a file in Supabase storage
export const downloadFileContent = async (filePath: string): Promise<FileContent> => {
  try {
    const { data, error } = await supabase.storage
      .from('support-files')
      .download(filePath);
    
    if (error) throw error;

    const text = await data.text();
    const fileName = filePath.split('/').pop() || 'unknown';
    
    return {
      fileName,
      content: text
    };
  } catch (error) {
    console.error(`Error downloading file ${filePath}:`, error);
    return {
      fileName: filePath.split('/').pop() || 'unknown',
      content: `Error downloading file content`
    };
  }
};
