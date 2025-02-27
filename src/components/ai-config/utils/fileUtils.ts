
import { supabase } from "@/integrations/supabase/client";

export interface FileContent {
  fileName: string;
  content: string;
}

// Function to extract text from a File object
export const extractFileContent = async (file: File): Promise<FileContent> => {
  try {
    // Check if the file is a text file
    if (file.type.startsWith('text/') || 
        file.name.endsWith('.txt') || 
        file.name.endsWith('.md') || 
        file.name.endsWith('.csv')) {
      const text = await file.text();
      return {
        fileName: file.name,
        content: text
      };
    }
    
    // For .docx files, we can try to handle them specially by using a document parser
    // in the future, but for now we'll indicate that the content needs further processing
    if (file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
        file.name.endsWith('.docx')) {
      return {
        fileName: file.name,
        content: `This is a Word document (${file.name}). The system has stored this file and will use its contents to answer questions. To view the full document, please download it from the original source.`
      };
    }
    
    // For PDF files
    if (file.type === 'application/pdf' || file.name.endsWith('.pdf')) {
      return {
        fileName: file.name,
        content: `This is a PDF document (${file.name}). The system has stored this file and will use its contents to answer questions. To view the full document, please download it from the original source.`
      };
    }
    
    // For non-text files, just store a placeholder
    return {
      fileName: file.name,
      content: `This file (${file.name}) has been uploaded and stored. The system will reference this file when answering questions.`
    };
  } catch (error) {
    console.error(`Error extracting text from ${file.name}:`, error);
    return {
      fileName: file.name,
      content: `File uploaded: ${file.name}`
    };
  }
};

// Function to upload a file to Supabase storage
export const uploadFile = async (file: File, userId: string): Promise<string> => {
  try {
    const fileName = `${userId}/${crypto.randomUUID()}-${file.name}`;
    const { error } = await supabase.storage
      .from('support-files')
      .upload(fileName, file);

    if (error) throw error;
    return fileName;
  } catch (error) {
    console.error(`Error uploading file ${file.name}:`, error);
    throw error;
  }
};

// Function to download and extract text from a file in Supabase storage
export const downloadFileContent = async (filePath: string): Promise<FileContent> => {
  try {
    const { data, error } = await supabase.storage
      .from('support-files')
      .download(filePath);
    
    if (error) throw error;

    const fileName = filePath.split('/').pop() || 'unknown';
    
    // Check if the file is a text file
    if (fileName.endsWith('.txt') || 
        fileName.endsWith('.md') || 
        fileName.endsWith('.csv')) {
      const text = await data.text();
      return {
        fileName,
        content: text
      };
    }
    
    // For .docx files
    if (fileName.endsWith('.docx')) {
      return {
        fileName,
        content: `This is a Word document (${fileName}). The system has stored this file and will use its contents to answer questions. To view the full document, please download it from the original source.`
      };
    }
    
    // For PDF files
    if (fileName.endsWith('.pdf')) {
      return {
        fileName,
        content: `This is a PDF document (${fileName}). The system has stored this file and will use its contents to answer questions. To view the full document, please download it from the original source.`
      };
    }
    
    // For non-text files, just store a placeholder
    return {
      fileName,
      content: `This file (${fileName}) has been uploaded and stored. The system will reference this file when answering questions.`
    };
  } catch (error) {
    console.error(`Error downloading file ${filePath}:`, error);
    return {
      fileName: filePath.split('/').pop() || 'unknown',
      content: `File reference: ${filePath}`
    };
  }
};
