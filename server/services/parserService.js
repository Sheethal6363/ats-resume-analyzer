const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');

/**
 * Extract raw text content from uploaded file buffer or path
 * @param {Buffer} fileBuffer 
 * @param {string} fileType ('pdf', 'docx', 'txt')
 */
const extractTextFromFile = async (fileBuffer, fileType) => {
  if (!fileBuffer) {
    throw new Error('File buffer is empty or missing');
  }

  const type = fileType.toLowerCase();

  try {
    if (type === 'pdf' || type.includes('pdf')) {
      const data = await pdfParse(fileBuffer);
      return data.text || '';
    } else if (type === 'docx' || type.includes('docx') || type.includes('document')) {
      const result = await mammoth.extractRawText({ buffer: fileBuffer });
      return result.value || '';
    } else if (type === 'txt' || type.includes('text')) {
      return fileBuffer.toString('utf-8');
    } else {
      // Fallback try pdfParse, then UTF-8 string
      try {
        const data = await pdfParse(fileBuffer);
        if (data.text) return data.text;
      } catch (e) {
        // Ignore fallback error
      }
      return fileBuffer.toString('utf-8');
    }
  } catch (error) {
    console.error(`[File Parser Error] (${fileType}):`, error.message);
    throw new Error(`Failed to parse ${fileType} file content: ${error.message}`);
  }
};

module.exports = { extractTextFromFile };
