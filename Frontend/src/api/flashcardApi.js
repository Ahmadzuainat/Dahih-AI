import api from './axiosInstance';

export const getFlashcards = (documentId) =>
  api.get(`/flashcards${documentId ? `/${documentId}` : ''}`);

export const toggleFavorite = (cardId) =>
  api.put(`/flashcards/${cardId}/star`);

export const reviewCard = (cardId, rating) =>
  api.post(`/flashcards/${cardId}/review`, { rating });

export const deleteFlashcard = (id) =>
  api.delete(`/flashcards/${id}`);
