import multer from 'multer';
import path from 'path'; // to deal with file paths like : uploads/documents/file.pdf
import { fileURLToPath } from 'url';
import fs from 'fs'; // File System we use it to create the uploads/documents directory if it doesn't exist

const __filename = fileURLToPath(import.meta.url); // Get the current file name  الحصول على مكان الملف الحالي
// import.meta.url = get the URL of the current module (file) in Node.js

const __dirname = path.dirname(__filename); // Get the current directory name

const uploadDir = path.join(__dirname, '../uploads/documents');  // the place where we save the pdf مكان تخزين ال PDFs

// Check if the upload directory exists, if not create it
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Configure storage
const storage = multer.diskStorage({
  //  where to store the uploaded files ? we will store them in the uploads/documents directory
  destination: (req, file, cb) => {
    // cb is a callback function that call uploadDir
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, `${uniqueSuffix}-${file.originalname}`);
  }
});

// File filter - only PDFs
const fileFilter = (req, file, cb) => {
  if (file.mimetype === 'application/pdf') {
    cb(null, true);
  } else {
    cb(new Error('Only PDF files are allowed!'), false);
  }
};

// Configure multer
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 20971520 // if we need a 2oMB limit we can make it 20971520 (20 * 1024 * 1024) or we can use the env variable MAX_FILE_SIZE
  }
});

export default upload;