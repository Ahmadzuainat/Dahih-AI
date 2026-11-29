import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getQuizResults } from '../../api/quizApi';
import { LoadingSpinner, ErrorMessage } from '../../components/common/index.jsx';

export default function QuizResultPage() {
  const { id } = useParams();          // معرف الكويز من الرابط
  const navigate = useNavigate();      // للتنقل بين الصفحات

  // 1. حالات الذاكرة (States)
  const [quiz, setQuiz]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');

  // 2. جلب نتيجة الكويز وتفاصيل الإجابات والتفسيرات من الباك إند
  useEffect(() => {
    getQuizResults(id)
      .then(res => {
        const raw = res.data?.data || res.data;
        const quizInfo = raw.quiz || raw;
        const detailedResults = raw.results || [];
        setQuiz({
          ...quizInfo,
          score: quizInfo.score ?? 0,
          totalScore: quizInfo.totalQuestions || detailedResults.length || 1,
          results: detailedResults
        });
      })
      .catch(() => setError('فشل تحميل النتائج'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <LoadingSpinner />;
  if (error)   return <ErrorMessage message={error} />;
  if (!quiz)   return null;

  // حساب النسبة المئوية وتحديد حالة الاجتياز (50% فأعلى)
  const pct = Math.round(quiz.score);
  const isPassed = pct >= 50;
  const correctCount = quiz.results?.filter(r => r.isCorrect).length || Math.round((pct / 100) * quiz.totalScore);
  const totalCount = quiz.totalScore;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* بطاقة ملخص النتيجة والدرجة النهائية */}
      <div className={`card text-center py-8 ${isPassed ? 'bg-gradient-to-br from-green-50 to-emerald-50' : 'bg-gradient-to-br from-red-50 to-orange-50'}`}>
        <div className="text-5xl mb-3">{isPassed ? '🎉' : '💪'}</div>
        <h1 className="text-2xl font-bold text-gray-800 mb-1">{quiz.title}</h1>
        <p className="text-gray-500 text-sm mb-5">{quiz.document?.title}</p>

        {/* النسبة المئوية بلون مميز */}
        <div className={`text-6xl font-black mb-2 ${isPassed ? 'text-green-600' : 'text-red-500'}`}>
          {pct}%
        </div>
        <p className="text-gray-600 font-medium">
          {correctCount} من {totalCount} إجابة صحيحة
        </p>

        {/* تفصيل عدد الإجابات الصحيحة والخاطئة */}
        <div className="flex justify-center gap-8 mt-6">
          <div className="text-center">
            <p className="text-2xl font-bold text-green-600">{correctCount}</p>
            <p className="text-xs text-gray-400">صحيح</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-red-500">{totalCount - correctCount}</p>
            <p className="text-xs text-gray-400">خطأ</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-blue-600">{totalCount}</p>
            <p className="text-xs text-gray-400">المجموع</p>
          </div>
        </div>

        <p className={`mt-4 text-sm font-medium ${isPassed ? 'text-green-700' : 'text-red-600'}`}>
          {isPassed ? '✅ ممتاز! لقد اجتزت الكويز بنجاح' : '📚 حاول مراجعة الوثيقة والمحاولة مرة أخرى'}
        </p>
      </div>

      {/* تفاصيل مراجعة كل سؤال مع إجابة الطالب وتفسير الذكاء الاصطناعي */}
      <div className="space-y-4">
        <h2 className="font-bold text-gray-800 text-lg">تفاصيل الإجابات والتفسيرات</h2>
        {(quiz.results || []).map((q, i) => {
          const isCorrect = q.isCorrect;
          return (
            <div key={i} className={`card border-r-4 ${isCorrect ? 'border-green-500' : 'border-red-500'}`}>
              <div className="flex items-start gap-3 mb-3">
                <span className={`text-lg flex-shrink-0 ${isCorrect ? 'text-green-500' : 'text-red-500'}`}>
                  {isCorrect ? '✅' : '❌'}
                </span>
                <p className="font-medium text-gray-800 leading-relaxed">{q.question}</p>
              </div>

              {/* الخيارات مع تلوين الإجابة الصحيحة وإجابة الطالب الخاطئة */}
              <div className="space-y-2 mb-3">
                {(q.options || []).map((opt, j) => (
                  <div
                    key={j}
                    className={`px-3 py-2 rounded-lg text-sm ${
                      opt === q.correctAnswer
                        ? 'bg-green-100 text-green-700 font-medium'
                        : opt === q.selectedAnswer && !isCorrect
                          ? 'bg-red-100 text-red-700'
                          : 'text-gray-500'
                    }`}
                  >
                    {opt === q.correctAnswer && '✓ (الإجابة الصحيحة) '}
                    {opt === q.selectedAnswer && !isCorrect && '✗ (إجابتك) '}
                    {opt}
                  </div>
                ))}
              </div>

              {/* تفسير الذكاء الاصطناعي لسبب الإجابة الصحيحة */}
              {q.explanation && (
                <div className="bg-blue-50 rounded-lg px-3 py-2 text-sm text-blue-700">
                  <span className="font-medium">💡 تفسير الذكاء الاصطناعي: </span>
                  {q.explanation}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* أزرار العودة للوثائق أو للوحة التحكم */}
      <div className="flex gap-3">
        <button onClick={() => navigate('/documents')} className="btn-secondary flex-1">
          العودة للوثائق
        </button>
        <button onClick={() => navigate('/dashboard')} className="btn-primary flex-1">
          لوحة التحكم
        </button>
      </div>
    </div>
  );
}
