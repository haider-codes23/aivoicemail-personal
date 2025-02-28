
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
): Promise<{vector_id: string}> => {
  try {
    // Call our Supabase edge function to update the Bland AI knowledgebase
    const { data, error } = await supabase.functions.invoke('update-bland-knowledgebase', {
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
    return data;
  } catch (error) {
    console.error('Failed to update Bland AI knowledgebase:', error);
    throw error;
  }
};

// Create a new knowledgebase in Bland AI
export const createBlandAIKnowledgebase = async (
  phoneNumber: string,
  userId: string
): Promise<{vector_id: string}> => {
  try {
    // Get a new Supabase JWT token
    const { data: { session } } = await supabase.auth.getSession();
    const token = session?.access_token;
    
    if (!token) {
      throw new Error('No authentication token available');
    }
    
    // Call the edge function to create a new knowledgebase
    const response = await fetch('https://nbilomktthuilfrrvokw.supabase.co/functions/v1/create-knowledgebase', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        phone_number: phoneNumber,
        user_id: userId
      })
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('Knowledgebase error response:', errorText);
      throw new Error(`Failed to create knowledgebase: ${response.statusText}`);
    }
    
    const data = await response.json();
    console.log('Knowledgebase created successfully:', data);
    
    // The edge function already updates the user settings table with the knowledgebase ID
    // This is a backup in case that didn't happen for some reason
    if (data.knowledgebase_id || data.vector_id) {
      const knowledgebaseId = data.knowledgebase_id || data.vector_id;
      console.log('Verifying knowledgebase ID is set:', knowledgebaseId);
      
      // First check if the ID is already set
      const { data: settings } = await supabase
        .from('user_settings')
        .select('basic_knowledgebase_id')
        .eq('user_id', userId)
        .single();
      
      // Only update if the ID isn't already set
      if (!settings?.basic_knowledgebase_id) {
        console.log('Basic knowledgebase ID not set, updating with:', knowledgebaseId);
        const { error } = await supabase
          .from('user_settings')
          .update({ basic_knowledgebase_id: knowledgebaseId })
          .eq('user_id', userId);
          
        if (error) {
          console.error('Error updating user settings with new knowledgebase ID:', error);
        }
      } else {
        console.log('Basic knowledgebase ID already set:', settings.basic_knowledgebase_id);
      }
    }
    
    return data;
  } catch (error) {
    console.error('Exception during knowledgebase creation:', error);
    throw error;
  }
};
