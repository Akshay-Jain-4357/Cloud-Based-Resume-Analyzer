import pdf from 'pdf-parse';
import mammoth from 'mammoth';

export const parseResumeText = async (fileBuffer: Buffer, mimeType: string): Promise<string> => {
  if (mimeType === 'application/pdf') {
    const data = await pdf(fileBuffer);
    return data.text;
  } else if (
    mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
    mimeType === 'application/msword'
  ) {
    const result = await mammoth.extractRawText({ buffer: fileBuffer });
    return result.value;
  } else {
    // If not pdf or docx, fall back to plain text
    return fileBuffer.toString('utf-8');
  }
};
