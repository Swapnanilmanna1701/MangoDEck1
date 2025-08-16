import fs from 'fs';
import path from 'path';

import mammoth from 'mammoth';
// Using dynamic import for pdf-parse to avoid module loading issues

export async function processFile(filePath: string, mimeType: string): Promise<string> {
  try {
    const fileExtension = path.extname(filePath).toLowerCase();
    
    switch (fileExtension) {
      case '.txt':
        return fs.readFileSync(filePath, 'utf-8');
        
      case '.pdf':
        const pdfBuffer = fs.readFileSync(filePath);
        const pdfParse = await import('pdf-parse');
        const data = await pdfParse.default(pdfBuffer);
        return data.text;
        
      case '.docx':
        const result = await mammoth.extractRawText({ path: filePath });
        return result.value;
        
      default:
        throw new Error(`Unsupported file type: ${fileExtension}`);
    }
  } catch (error: any) {
    throw new Error(`File processing failed: ${error.message}`);
  } finally {
    // Clean up uploaded file
    try {
      fs.unlinkSync(filePath);
    } catch (cleanupError) {
      console.error('Failed to clean up uploaded file:', cleanupError);
    }
  }
}
