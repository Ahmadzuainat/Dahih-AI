import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' }
});

// أضف الـ token تلقائياً لكل طلب
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('dahih_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// معالجة 401 — انتهت الجلسة (فقط عند استدعاء مسار محمي وليس أثناء محاولة تسجيل الدخول)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isAuthRoute = error.config?.url?.includes('/auth/login') || error.config?.url?.includes('/auth/register');
    if (error.response?.status === 401 && !isAuthRoute) {
      localStorage.removeItem('dahih_token');
      localStorage.removeItem('dahih_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
