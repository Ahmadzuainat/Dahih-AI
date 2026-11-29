import api from './axiosInstance';

export const uploadDocument = (formData) =>
  api.post('/documents/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });

export const getDocuments  = ()    => api.get('/documents');
export const getDocument   = (id)  => api.get(`/documents/${id}`);
export const deleteDocument= (id)  => api.delete(`/documents/${id}`);
