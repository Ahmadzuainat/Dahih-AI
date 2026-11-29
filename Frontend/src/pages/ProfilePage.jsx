import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { updatePassword } from '../api/authApi';
import { User, Lock, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [form, setForm]     = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

  const handleChange = (e) => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.newPassword !== form.confirmPassword)
      return setMessage({ text: 'كلمتا المرور الجديدة غير متطابقتان', type: 'error' });
    if (form.newPassword.length < 6)
      return setMessage({ text: 'كلمة المرور الجديدة يجب أن تكون 6 أحرف على الأقل', type: 'error' });

    setLoading(true);
    try {
      await updatePassword({ currentPassword: form.currentPassword, newPassword: form.newPassword });
      setMessage({ text: 'تم تغيير كلمة المرور بنجاح ✅', type: 'success' });
      setForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      setMessage({ text: err.response?.data?.error || err.response?.data?.message || 'فشل تغيير كلمة المرور', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <div className="max-w-lg mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">الملف الشخصي</h1>

      {/* User Info */}
      <div className="card">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center">
            <span className="text-2xl font-bold text-blue-600">
              {(user?.name || user?.username || 'U')?.charAt(0).toUpperCase()}
            </span>
          </div>
          <div>
            <h2 className="font-bold text-gray-800 text-lg">{user?.name || user?.username}</h2>
            <p className="text-gray-400 text-sm">{user?.email}</p>
          </div>
        </div>
      </div>

      {/* Change Password */}
      <div className="card space-y-4">
        <div className="flex items-center gap-2">
          <Lock className="w-5 h-5 text-gray-400" />
          <h2 className="font-bold text-gray-800">تغيير كلمة المرور</h2>
        </div>

        {message.text && (
          <div className={`text-sm px-4 py-3 rounded-xl ${
            message.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-600'
          }`}>
            {message.text}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {[
            { name: 'currentPassword', label: 'كلمة المرور الحالية' },
            { name: 'newPassword',     label: 'كلمة المرور الجديدة' },
            { name: 'confirmPassword', label: 'تأكيد كلمة المرور الجديدة' },
          ].map(field => (
            <div key={field.name}>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{field.label}</label>
              <input
                type="password"
                name={field.name}
                value={form[field.name]}
                onChange={handleChange}
                placeholder="••••••••"
                required
                className="input-field"
              />
            </div>
          ))}
          <button type="submit" disabled={loading} className="btn-primary w-full py-3">
            {loading ? 'جاري الحفظ...' : 'حفظ التغييرات'}
          </button>
        </form>
      </div>

      {/* Logout */}
      <div className="card">
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-red-500 border-2 border-red-100 hover:bg-red-50 transition-colors font-medium"
        >
          <LogOut className="w-5 h-5" />
          تسجيل الخروج
        </button>
      </div>
    </div>
  );
}
