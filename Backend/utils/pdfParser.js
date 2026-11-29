import fs from "fs/promises"; // File System = to deal with file operations on the server and device 
import { PDFParse } from "pdf-parse";

// Export a function to parse PDF files
export const extractTextFromPDF = async (filePath) => {
  try {
    const dataBuffer = await fs.readFile(filePath); //افتح الملف الموجود في هذا المسار واقرأ محتواه
    // pdf-parse expects a Uint8Array
    const parser = new PDFParse(new Uint8Array(dataBuffer)); // نحول البيانات إلى النوع الذي تتوقعه المكتبة الي هو ال Uint8Array
    const result = await parser.getText(); // استخرج النص من ملف PDF
    const info = await parser.getInfo(); // استخرج معلومات عن ملف PDF مثل عدد الصفحات واسم المؤلف

    // Return the extracted text from the PDF
    return {
      text: result.text || "", // Extracted text from the PDF
      numPages: result.total || 0, // Number of pages in the PDF
      info: info ? info.info : {}, // Metadata information about the PDF
    };
  } catch (error) {
    console.error(`Error parsing PDF: ${error.message}`);
    throw new Error(`Error parsing PDF: ${error.message}`);
  }
};
