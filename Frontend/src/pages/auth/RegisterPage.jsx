import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { register as registerApi } from '../../api/authApi';
import { Brain } from 'lucide-react';

export default function RegisterPage() {
  const [form, setForm]       = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate  = useNavigate();

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || form.name.trim().length < 3) {
      return setError('اسم المستخدم يجب أن يكون 3 أحرف على الأقل');
    }
    if (form.password !== form.confirmPassword) {
      return setError('كلمتا المرور غير متطابقتان');
    }
    if (form.password.length < 6) {
      return setError('كلمة المرور يجب أن تكون 6 أحرف على الأقل');
    }
    setLoading(true);
    try {
      const res = await registerApi({ username: form.name, email: form.email, password: form.password });
      login(res.data.token, res.data.user);
      navigate('/dashboard');
    } catch (err) {
      if (!err.response) {
        setError('فشل الاتصال بالخادم. يرجى التحقق من تشغيل الباك اند وقاعدة البيانات.');
      } else {
        setError(err.response.data?.error || err.response.data?.message || 'فشل إنشاء الحساب');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-8">
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center mb-4">
            <Brain className="w-9 h-9 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-800">إنشاء حساب جديد</h1>
          <p className="text-gray-400 text-sm mt-1">ابدأ رحلتك التعليمية مع Dahih-Ai</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl px-4 py-3 mb-5">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {[
            { name: 'name',            label: 'الاسم الكامل',       type: 'text',     placeholder: 'محمد أحمد' },
            { name: 'email',           label: 'البريد الإلكتروني',  type: 'email',    placeholder: 'example@email.com' },
            { name: 'password',        label: 'كلمة المرور',        type: 'password', placeholder: '••••••••' },
            { name: 'confirmPassword', label: 'تأكيد كلمة المرور', type: 'password', placeholder: '••••••••' },
          ].map(field => (
            <div key={field.name}>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{field.label}</label>
              <input
                type={field.type}
                name={field.name}
                value={form[field.name]}
                onChange={handleChange}
                placeholder={field.placeholder}
                required
                className="input-field"
              />
            </div>
          ))}
          <button type="submit" disabled={loading} className="btn-primary w-full py-3 text-base mt-2">
            {loading ? 'جاري الإنشاء...' : 'إنشاء الحساب'}
          </button>
        </form>

        <p className="text-center text-sm text-gray-500 mt-6">
          لديك حساب بالفعل؟{' '}
          <Link to="/login" className="text-blue-600 font-medium hover:underline">تسجيل الدخول</Link>
        </p>
      </div>
    </div>
  );
}
