import api from './axiosInstance';

export const sendChatMessage = (data) =>
  api.post('/ai/chat', {
    documentId: data.documentId,
    question: data.message || data.question,
    lang: data.lang || 'ar'
  });

export const getChatHistory = (documentId) =>
  api.get(`/ai/chat-history/${documentId}`);

export const generateSummary = (documentId, lang) =>
  api.post('/ai/generate-summary', { documentId, lang });

export const explainConcept = (documentId, concept, lang) =>
  api.post('/ai/explain-concept', { documentId, concept, lang });

export const generateFlashcards = (documentId, count, lang) =>
  api.post('/ai/generate-flashcards', { documentId, count, lang });

export const generateQuiz = (documentId, count, lang) =>
  api.post('/ai/generate-quiz', { documentId, numQuestions: count, lang });
