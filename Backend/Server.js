// تحميل Environment Variables
import dotenv from "dotenv";
dotenv.config();

import express from "express";
// Cross-Origin Resource Sharing
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";

import connectDB from "./config/db.js";
import errorHandler from "./middlewares/errorHandler.js";
const PORT = process.env.PORT || 5000;

const app = express();


// Routes
import authRoutes from "./routers/authRoutes.js";
import documentRouter from "./routers/documentRouter.js";
import FlashcardRouter from "./routers/flashcardsRouter.js";
import aiRoutes from './routers/aiRouter.js';
import quizRoutes from './routers/quizRouter.js';
import progressRoutes from './routers/progressRoutes.js';
// ES6 __dirname alternative
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);


// ====================
// General Middlewares
// ====================

// middleware to make backend accept JSON data in request body
app.use(express.json());

app.use(
  cors({
    origin: "*",
    // allow evry method and header for CORS requests from frontend to backend
    methods: ["GET", "POST", "PUT", "DELETE"],
    //  allow headers for CORS requests from frontend to backend
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  })
);

// middleware to make backend accept URL-encoded data like application/x-www-form-urlencoded=username=Ahmad&email=test%40gmail.com in request body
app.use(express.urlencoded({ extended: true }));


// ====================
// Static Files
// ====================

app.use("/uploads", express.static(path.join(__dirname, "uploads")));


// ====================
// Routes
// ====================

app.use("/api/auth", authRoutes);
app.use("/api/documents", documentRouter);
app.use("/api/flashcards", FlashcardRouter);
app.use('/api/ai', aiRoutes);
app.use('/api/quizzes', quizRoutes);
app.use('/api/progress', progressRoutes);
// ====================
// 404 Error
// ====================

// 404 Middleware if no route is matched
app.use((req, res, next) => {
  res.status(404).json({
    successful: false,
    error: "Route not found",
    statuscode: 404,
  });
});


// ====================
// Global Error Handler
// ====================

app.use(errorHandler);


// ====================
// Start Server
// ====================

async function startServer() {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT} 
    http://localhost:${PORT}`);
  });
}

startServer();


// ====================
// Unhandled Rejection
// ====================

process.on("unhandledRejection", (err) => {
  console.error(`Unhandled Rejection: ${err.message}`);

  process.exit(1);
});