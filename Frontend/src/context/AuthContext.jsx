import { createContext, useContext, useState, useEffect } from 'react';
import { getProfile } from '../api/authApi';

// إنشاء الـ Context لمشاركة بيانات المستخدم في كل صفحات الموقع
const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  // استرجاع المستخدم المبدئي فوراً من localStorage لتجنب شاشة التحميل البيضاء
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('dahih_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(() => !localStorage.getItem('dahih_token'));

  // التحقق من صلاحية التوكن في الخلفية دون تعطيل واجهة المستخدم
  useEffect(() => {
    const token = localStorage.getItem('dahih_token');
    if (token) {
      getProfile()
        .then(res => {
          const userData = res.data?.data || res.data?.user || res.data;
          setUser(userData);
          localStorage.setItem('dahih_user', JSON.stringify(userData));
        })
        .catch(() => {
          localStorage.removeItem('dahih_token');
          localStorage.removeItem('dahih_user');
          setUser(null);
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  // دالة تسجيل الدخول: تخزين التوكن وبيانات المستخدم في localStorage والذاكرة
  const login = (token, userData) => {
    localStorage.setItem('dahih_token', token);
    localStorage.setItem('dahih_user', JSON.stringify(userData));
    setUser(userData);
  };

  // دالة تسجيل الخروج: حذف التوكن والبيانات وتصفير حالة المستخدم
  const logout = () => {
    localStorage.removeItem('dahih_token');
    localStorage.removeItem('dahih_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

// Hook مخصص ليسهل الوصول لمعلومات المستخدم من أي صفحة: useAuth()
export const useAuth = () => useContext(AuthContext);
