# 🎓 Dahih AI — Intelligent Study & Educational Platform

<p align="center">
  <b>A Full-Stack AI-Powered Learning Assistant for Modern Students</b><br>
  Empowers students to upload academic PDFs, generate interactive flashcards, take intelligent quizzes, extract structured summaries, and converse directly with course materials using RAG (Retrieval-Augmented Generation) and Google Gemini.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Node.js-v24.x-green?logo=node.js" alt="Node.js">
  <img src="https://img.shields.io/badge/Express-v5.x-lightgrey?logo=express" alt="Express">
  <img src="https://img.shields.io/badge/React-v19.x-blue?logo=react" alt="React">
  <img src="https://img.shields.io/badge/Vite-v8.x-purple?logo=vite" alt="Vite">
  <img src="https://img.shields.io/badge/MongoDB-Mongoose-brightgreen?logo=mongodb" alt="MongoDB">
  <img src="https://img.shields.io/badge/Google_Gemini-Gemini_3.5_Flash-orange?logo=google" alt="Google Gemini">
</p>

---

## 🌟 Key Features

### 🤖 AI Engine & Document Intelligence:
* **Smart Flashcard Generation:** Extracts high-yield concepts, generates questions, answers, and assigns difficulty tiers (`easy`, `medium`, `hard`) directly into the database.
* **AI Quiz Generation:** Creates 4-option multiple-choice quizzes (MCQs) with automated answer validation and educational explanations.
* **Document Summarization:** Analyzes multi-page academic texts and produces clear, structured executive overviews.
* **Context-Aware Document Chat (RAG):** Splits documents into semantic chunks and queries only relevant segments, ensuring precise and grounded answers without hallucinations.
* **Concept Explainer:** Decodes complex theories or technical keywords with step-by-step educational explanations and practical examples.

### 🛡️ Security & Access Control:
* Secure authentication using **bcryptjs** password hashing and **JSON Web Tokens (JWT)**.
* Multi-tenant data isolation ensuring complete privacy for each student's study materials.

### 📂 File Management:
* Robust PDF ingestion pipeline powered by **Multer** and **pdf-parse**.
* Asynchronous background text processing and overlapping semantic chunking.

---

## 🏗️ System Architecture

Built on standard **MVC (Model-View-Controller)** principles in the backend and a modern **Single Page Application (SPA)** in the frontend:

```
Dahih-AI/
├── Backend/                    # Node.js & Express RESTful API
│   ├── config/                 # Database and file upload configurations
│   ├── Controllers/            # Business logic (Auth, Documents, Flashcards, AI)
│   ├── middlewares/            # JWT authorization and centralized error handling
│   ├── models/                 # Mongoose schemas (User, Document, Flashcard, Quiz, ChatHistory)
│   ├── routers/                # Modular route controllers
│   ├── utils/                  # AI engine (geminiService), PDF parser, and text chunker
│   └── Server.js               # Application entry point
│
└── Frontend/                   # React + Vite Client
    ├── src/
    │   ├── Components/         # Navigation layouts and route protection guards
    │   ├── context/            # Global authentication state management
    │   ├── pages/              # Views (Auth, Dashboard, Documents, Flashcards, Profile)
    │   ├── service/            # API client service layer
    │   └── utils/              # Axios instance configuration and interceptors
    ├── vite.config.js          # Vite and Tailwind CSS integration
    └── package.json
```

---

## 🛠️ Tech Stack

### **Backend:**
* **Runtime:** Node.js
* **Framework:** Express.js
* **Database:** MongoDB Atlas via **Mongoose**
* **AI Integration:** `@google/genai` (Google Gemini 3.5 Flash Lite)
* **Security:** JWT (`jsonwebtoken`) & `bcryptjs`
* **File Parser:** `multer` & `pdf-parse`

### **Frontend:**
* **Library:** React 19 + Vite 8
* **Styling:** Tailwind CSS v4 + Urbanist Typography
* **Iconography:** Lucide React
* **Navigation:** React Router DOM (v7)
* **HTTP Client:** Axios (with automated Bearer token interceptors)
* **Toasts:** React Hot Toast

---

## 🚀 Getting Started

### Prerequisites:
* **Node.js** (v18 or higher recommended)
* **MongoDB** connection
* **Google Gemini API Key**

### 1. Backend Setup:
```bash
cd Backend
npm install
npm run dev
# Server runs on http://localhost:5000
```

---

### 2. Frontend Setup:
```bash
cd Frontend
npm install
npm run dev
# Application accessible at http://localhost:5173
```

---

## 📄 License
Designed and developed as an AI-powered academic learning companion &copy; 2026.
