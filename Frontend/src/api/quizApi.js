import api from './axiosInstance';

export const getQuizzes = (documentId) =>
  api.get(`/quizzes${documentId ? `/${documentId}` : ''}`);

export const getQuiz = (id) =>
  api.get(`/quizzes/quiz/${id}`);

export const submitQuiz = (id, answers) =>
  api.post(`/quizzes/${id}/submit`, { answers });

export const getQuizResults = (id) =>
  api.get(`/quizzes/${id}/results`);

export const deleteQuiz = (id) =>
  api.delete(`/quizzes/${id}`);
