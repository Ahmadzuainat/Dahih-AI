import { useState, useEffect } from 'react';
import { generateQuiz } from '../../api/aiApi';
import { getQuizzes } from '../../api/quizApi';
import { LoadingSpinner } from '../../components/common/index.jsx';
import { RefreshCw } from 'lucide-react';

export default function QuizTab({ documentId, navigate, lang }) {
  const [quizzes, setQuizzes]       = useState([]);
  const [loading, setLoading]       = useState(false);
  const [generating, setGenerating] = useState(false);
  const [count, setCount]           = useState(5);
  const [genError, setGenError]     = useState('');

  const fetchQuizzes = () => {
    setLoading(true);
    getQuizzes(documentId)
      .then(res => {
        const list = res.data?.data || res.data?.quizzes || (Array.isArray(res.data) ? res.data : []);
        setQuizzes(list);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchQuizzes();
  }, [documentId]);

  const handleGenerate = async () => {
    setGenerating(true);
    setGenError('');
    try {
      const res = await generateQuiz(documentId, count, lang);
      const quizObj = res.data?.data || res.data?.quiz;
      if (quizObj?._id) {
        navigate(`/quiz/${quizObj._id}`);
      } else {
        fetchQuizzes();
      }
    } catch (err) {
      setGenError(err.response?.data?.message || 'فشل إنشاء الكويز');
    } finally {
      setGenerating(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-4">
      {/* أدوات التحكم وتوليد كويز جديد */}
      <div className="card flex flex-wrap items-center gap-3">
        <select
          value={count}
          onChange={e => setCount(+e.target.value)}
          className="input-field w-auto"
        >
          {[3, 5, 10, 15].map(n => (
            <option key={n} value={n}>
              {n} أسئلة
            </option>
          ))}
        </select>
        <button
          onClick={handleGenerate}
          disabled={generating}
          className="btn-primary flex items-center gap-2"
        >
          <RefreshCw className={`w-4 h-4 ${generating ? 'animate-spin' : ''}`} />
          {generating ? 'جاري الإنشاء...' : 'إنشاء كويز جديد'}
        </button>
      </div>

      {genError && (
        <div className="bg-red-50 text-red-500 p-4 rounded-xl text-sm border border-red-200">
          ❌ {genError}
        </div>
      )}

      {/* قائمة الكويزات */}
      {quizzes.length === 0 ? (
        <div className="card text-center py-12 text-gray-400">
          <span className="text-4xl block mb-3">📝</span>
          <p>لا توجد كويزات بعد — اضغط "إنشاء كويز جديد" للبدء</p>
        </div>
      ) : (
        <div className="space-y-3">
          {quizzes.map(quiz => (
            <div key={quiz._id} className="card flex items-center gap-4">
              <div className="flex-1">
                <p className="font-medium text-gray-800">{quiz.title}</p>
                <p className="text-sm text-gray-400">{quiz.questions?.length || 0} أسئلة</p>
              </div>

              {quiz.isCompleted || quiz.completedAt ? (
                <div className="text-right">
                  <p
                    className={`font-bold ${
                      (quiz.score ?? 0) >= 50 ? 'text-green-600' : 'text-red-500'
                    }`}
                  >
                    {Math.round(quiz.score ?? 0)}%
                  </p>
                  <button
                    onClick={() => navigate(`/quiz/${quiz._id}/results`)}
                    className="text-xs text-blue-500 hover:underline"
                  >
                    عرض النتائج
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => navigate(`/quiz/${quiz._id}`)}
                  className="btn-primary text-sm py-1.5"
                >
                  ابدأ الكويز
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

