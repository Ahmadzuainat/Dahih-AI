import express from "express";
import upload from "../config/multer.js";
import {
    uploadDocument,
    getAllDocuments,
    getDocumentById,
    deleteDocument
} from "../Controllers/documentController.js";

import protect from "../middlewares/auth.js";
const router = express.Router();

// Routes for document management
// The protect middleware is used to ensure that only authenticated users can access these routes. The upload.single('file') middleware is used to handle file uploads, specifically for a single file with the field name 'file'
router.post("/upload", protect, upload.single('file'), uploadDocument);
router.get("/", protect, getAllDocuments);
router.get("/:id", protect, getDocumentById);
router.delete("/:id", protect, deleteDocument);

export default router;
