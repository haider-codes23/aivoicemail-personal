
import { supabase } from "@/integrations/supabase/client";
import { extractFileContent, uploadFile, downloadFileContent, removeFile, FileContent } from "../utils/fileUtils";

export interface KeyValuePair {
  key: string;
  value: string;
}

// Process files and return their contents and paths
export const processFiles = async (files: File[], userId: string): Promise<{
  fileContents: FileContent[];
  filePaths: string[];
}> => {
  const fileContents: FileContent[] = [];
  const filePaths: string[] = [];

  for (const file of files) {
    try {
      // Extract content first to avoid issues with binary files
      const content = await extractFileContent(file);
      fileContents.push(content);
      
      // Upload file to storage
      const filePath = await uploadFile(file, userId);
      filePaths.push(filePath);
    } catch (error) {
      console.error(`Error processing file ${file.name}:`, error);
    }
  }

  return { fileContents, filePaths };
};

// Remove a file from storage and return updated file paths
export const removeFileFromStorage = async (filePath: string, existingFilePaths: string[]): Promise<string[]> => {
  try {
    await removeFile(filePath);
    return existingFilePaths.filter(path => path !== filePath);
  } catch (error) {
    console.error(`Error removing file ${filePath}:`, error);
    return existingFilePaths;
  }
};

// Get content from existing files
export const getExistingFilesContent = async (filePaths: string[]): Promise<FileContent[]> => {
  const fileContents: FileContent[] = [];

  for (const filePath of filePaths) {
    try {
      const content = await downloadFileContent(filePath);
      fileContents.push(content);
    } catch (error) {
      console.error(`Error getting content from ${filePath}:`, error);
    }
  }

  return fileContents;
};

// Format key-value pairs as text
export const formatKeyValuePairs = (pairs: KeyValuePair[]): string => {
  return pairs
    .map(pair => `${pair.key}: ${pair.value}`)
    .join('\n\n');
};

// Generate the combined knowledge base text
export const generateKnowledgeBaseText = (
  fileContents: FileContent[],
  keyValuePairsText: string
): string => {
  const contentBlocks = fileContents.map(content => 
    `File: ${content.fileName}\n${content.content}`
  );
  
  if (keyValuePairsText) {
    contentBlocks.push(`FAQ:\n${keyValuePairsText}`);
  }

  return contentBlocks.join('\n\n---\n\n');
};

// Update user settings with new knowledge base data
export const updateUserSettings = async (
  userId: string,
  keyValuePairs: KeyValuePair[],
  filePaths: string[],
  knowledgebaseText: string
): Promise<void> => {
  // Convert key-value pairs to JSONB format for storage
  const keyValuePairsObject = Object.fromEntries(
    keyValuePairs.map(pair => [pair.key, pair.value])
  );

  const { error } = await supabase
    .from('user_settings')
    .update({
      support_key_value_pairs: keyValuePairsObject,
      support_files_paths: filePaths,
      knowledgebase_text: knowledgebaseText
    })
    .eq('user_id', userId);

  if (error) throw error;
};

// Update knowledgebase in Bland AI
export const updateBlandAIKnowledgebase = async (
  knowledgebaseId: string,
  phoneNumber: string,
  knowledgebaseText: string
): Promise<void> => {
  try {
    // Call our Supabase edge function to update the Bland AI knowledgebase
    const { error } = await supabase.functions.invoke('update-bland-knowledgebase', {
      body: {
        knowledgebaseId,
        name: `${phoneNumber} knowledgebase`,
        description: "Customer support knowledgebase",
        text: knowledgebaseText
      }
    });

    if (error) {
      console.error('Error updating Bland AI knowledgebase:', error);
      throw error;
    }
    
    console.log('Successfully updated Bland AI knowledgebase:', knowledgebaseId);
  } catch (error) {
    console.error('Failed to update Bland AI knowledgebase:', error);
    throw error;
  }
};
