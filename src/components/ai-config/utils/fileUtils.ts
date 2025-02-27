
import { supabase } from "@/integrations/supabase/client";
import * as pdfjs from 'pdfjs-dist';

// Initialize PDF.js worker
const pdfjsWorker = await import('pdfjs-dist/build/pdf.worker.entry');
pdfjs.GlobalWorkerOptions.workerSrc = pdfjsWorker;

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
    
    // For PDF files
    if (file.type === 'application/pdf' || file.name.endsWith('.pdf')) {
      try {
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await pdfjs.getDocument({ data: arrayBuffer }).promise;
        let fullText = '';
        
        // Extract text from each page
        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const textContent = await page.getTextContent();
          const pageText = textContent.items.map((item: any) => item.str).join(' ');
          fullText += pageText + '\n\n';
        }
        
        return {
          fileName: file.name,
          content: fullText || `[PDF content extraction failed for ${file.name}]`
        };
      } catch (pdfError) {
        console.error(`Error extracting PDF content from ${file.name}:`, pdfError);
        return {
          fileName: file.name,
          content: `[PDF content extraction failed for ${file.name}]`
        };
      }
    }
    
    // For .docx files and other document types, we provide a fallback message
    // since browser-based DOCX parsing is complex and would require additional libraries
    if (file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
        file.name.endsWith('.docx')) {
      return {
        fileName: file.name,
        content: `[Document content from ${file.name}] - Browser cannot directly extract text from DOCX files. Consider converting to PDF or TXT for better content extraction.`
      };
    }
    
    // For non-text files, just store a placeholder
    return {
      fileName: file.name,
      content: `[Content extraction not supported for ${file.name} (${file.type})]`
    };
  } catch (error) {
    console.error(`Error extracting text from ${file.name}:`, error);
    return {
      fileName: file.name,
      content: `[Error extracting content from ${file.name}]`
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
    
    // For PDF files
    if (fileName.endsWith('.pdf')) {
      try {
        const arrayBuffer = await data.arrayBuffer();
        const pdf = await pdfjs.getDocument({ data: arrayBuffer }).promise;
        let fullText = '';
        
        // Extract text from each page
        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const textContent = await page.getTextContent();
          const pageText = textContent.items.map((item: any) => item.str).join(' ');
          fullText += pageText + '\n\n';
        }
        
        return {
          fileName,
          content: fullText || `[PDF content extraction failed for ${fileName}]`
        };
      } catch (pdfError) {
        console.error(`Error extracting PDF content from ${fileName}:`, pdfError);
        return {
          fileName,
          content: `[PDF content extraction failed for ${fileName}]`
        };
      }
    }
    
    // For .docx files - browser cannot directly parse DOCX files
    if (fileName.endsWith('.docx')) {
      return {
        fileName,
        content: `[Document content from ${fileName}] - Browser cannot directly extract text from DOCX files. Consider converting to PDF or TXT for better content extraction.`
      };
    }
    
    // For non-text files, just store a placeholder
    return {
      fileName,
      content: `[Content extraction not supported for ${fileName}]`
    };
  } catch (error) {
    console.error(`Error downloading file ${filePath}:`, error);
    return {
      fileName: filePath.split('/').pop() || 'unknown',
      content: `[Error extracting content from file]`
    };
  }
};
