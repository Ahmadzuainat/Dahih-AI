import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getDashboard } from '../api/dashboardApi';
import { LoadingSpinner, ErrorMessage, StatCard } from '../components/common/index.jsx';

export default function DashboardPage() {
  const { user } = useAuth();
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');

  useEffect(() => {
    getDashboard()
      .then(res => {
        const raw = res.data?.data || res.data;
        const overview = raw.overview || raw.stats || {};
        const recent = raw.recentActivity || {};
        setData({
          stats: {
            totalDocuments: overview.totalDocuments || 0,
            totalFlashcards: overview.totalFlashcards || 0,
            totalQuizzes: overview.totalQuizzes || 0,
            completedQuizzes: overview.completedQuizzes || 0,
            favoriteFlashcards: overview.starredFlashcards ?? overview.favoriteFlashcards ?? 0,
            avgScore: overview.averageScore ?? overview.avgScore ?? 0
          },
          recentDocuments: recent.documents || raw.recentDocuments || [],
          recentQuizzes: recent.quizzes || raw.recentQuizzes || []
        });
      })
      .catch(() => setError('فشل تحميل البيانات'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner text="تحميل لوحة التحكم..." />;
  if (error)   return <ErrorMessage message={error} onRetry={() => window.location.reload()} />;

  const { stats, recentDocuments, recentQuizzes } = data;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-800">
          مرحباً، {(user?.name || user?.username)?.split(' ')[0]} 👋
        </h1>
        <p className="text-gray-500 mt-1">إليك ملخص تقدمك التعليمي اليوم</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard label="الوثائق"        value={stats.totalDocuments}   icon="📄" color="blue" />
        <StatCard label="البطاقات"        value={stats.totalFlashcards}  icon="🃏" color="purple" />
        <StatCard label="الكويزات"        value={stats.totalQuizzes}     icon="📝" color="green" />
        <StatCard label="كويزات مكتملة"   value={stats.completedQuizzes} icon="✅" color="orange" />
        <StatCard label="بطاقات مفضلة"   value={stats.favoriteFlashcards} icon="⭐" color="orange" />
        <StatCard label="متوسط النتائج"  value={`${stats.avgScore}%`}   icon="🎯" color="green" />
      </div>

      {/* Recent Activity */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Recent Documents */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-gray-800">آخر الوثائق</h2>
            <Link to="/documents" className="text-blue-600 text-sm hover:underline">عرض الكل</Link>
          </div>
          {recentDocuments.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-6">لا توجد وثائق بعد</p>
          ) : (
            <div className="space-y-3">
              {recentDocuments.map(doc => (
                <Link
                  key={doc._id}
                  to={`/documents/${doc._id}`}
                  className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors group"
                >
                  <div className="w-10 h-10 bg-red-50 rounded-lg flex items-center justify-center flex-shrink-0">
                    <span className="text-lg">📄</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-700 truncate group-hover:text-blue-600">
                      {doc.title}
                    </p>
                    <p className="text-xs text-gray-400">
                      {(doc.fileSize / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Recent Quizzes */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-gray-800">آخر الكويزات</h2>
          </div>
          {recentQuizzes.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-6">لا توجد كويزات بعد</p>
          ) : (
            <div className="space-y-3">
              {recentQuizzes.map(quiz => {
                const pct = quiz.totalScore > 0
                  ? Math.round((quiz.score / quiz.totalScore) * 100)
                  : 0;
                return (
                  <div key={quiz._id} className="flex items-center gap-3 p-3 rounded-xl bg-gray-50">
                    <div className="w-10 h-10 bg-green-50 rounded-lg flex items-center justify-center flex-shrink-0">
                      <span className="text-lg">📝</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-700 truncate">{quiz.title}</p>
                      <p className="text-xs text-gray-400">{quiz.document?.title || quiz.documentId?.title}</p>
                    </div>
                    <span className={`text-sm font-bold ${pct >= 50 ? 'text-green-600' : 'text-red-500'}`}>
                      {pct}%
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card">
        <h2 className="font-bold text-gray-800 mb-4">ابدأ الآن</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { to: '/documents', icon: '📤', label: 'رفع وثيقة', color: 'bg-blue-50 text-blue-600' },
            { to: '/documents', icon: '💬', label: 'محادثة AI', color: 'bg-purple-50 text-purple-600' },
            { to: '/flashcards', icon: '🃏', label: 'مراجعة البطاقات', color: 'bg-green-50 text-green-600' },
            { to: '/documents', icon: '📝', label: 'إنشاء كويز', color: 'bg-orange-50 text-orange-600' },
          ].map((item, i) => (
            <Link
              key={i}
              to={item.to}
              className={`flex flex-col items-center gap-2 p-4 rounded-xl ${item.color} hover:opacity-80 transition-opacity`}
            >
              <span className="text-2xl">{item.icon}</span>
              <span className="text-xs font-medium text-center">{item.label}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
