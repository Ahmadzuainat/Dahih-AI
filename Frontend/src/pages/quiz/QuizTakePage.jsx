import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getQuiz, submitQuiz } from '../../api/quizApi';
import { LoadingSpinner, ErrorMessage } from '../../components/common/index.jsx';

export default function QuizTakePage() {
  const { id } = useParams();          // معرف الكويز من الرابط
  const navigate = useNavigate();      // للتنقل بين الصفحات

  // 1. حالات الذاكرة (States)
  const [quiz, setQuiz]               = useState(null);  // بيانات الكويز والأسئلة
  const [loading, setLoading]         = useState(true);  // حالة التحميل
  const [error, setError]             = useState('');    // رسالة الخطأ
  const [answers, setAnswers]         = useState([]);    // مصفوفة إجابات الطالب
  const [current, setCurrent]         = useState(0);     // مؤشر السؤال الحالي (يبدأ من 0)
  const [submitting, setSubmitting]   = useState(false); // حالة إرسال الإجابات
  const [submitError, setSubmitError] = useState('');    // خطأ عند الإرسال

  // 2. جلب بيانات الكويز من الباك إند
  useEffect(() => {
    getQuiz(id)
      .then(res => {
        const quizData = res.data?.data || res.data?.quiz || res.data;
        // إذا كان الكويز قد تم حله مسبقاً، نحول الطالب فوراً لصفحة النتائج
        if (quizData.isCompleted || quizData.completedAt) return navigate(`/quiz/${id}/results`);
        setQuiz(quizData);
        // تهيئة مصفوفة الإجابات بقيم فارغة بعدد الأسئلة
        const qCount = quizData.questions ? quizData.questions.length : 0;
        setAnswers(new Array(qCount).fill(null));
      })
      .catch(() => setError('فشل تحميل الكويز'))
      .finally(() => setLoading(false));
  }, [id]);

  // 3. دالة تسجيل إجابة الطالب على السؤال الحالي
  const handleAnswer = (option) => {
    setSubmitError('');
    setAnswers(prev => {
      const updated = [...prev];
      updated[current] = option;
      return updated;
    });
  };

  // 4. دالة إرسال الإجابات للباك إند للتصحيح
  const handleSubmit = async () => {
    setSubmitError('');
    if (answers.some(a => a === null)) {
      return setSubmitError('يرجى الإجابة على جميع الأسئلة قبل تسليم الاختبار');
    }
    setSubmitting(true);
    try {
      // تنسيق الإجابات لتطابق ما ينتظره الباك إند
      const formattedAnswers = answers.map((ans, idx) => ({
        questionIndex: idx,
        selectedAnswer: ans
      }));
      await submitQuiz(id, formattedAnswers);
      // بعد التصحيح ننتقل لصفحة النتيجة
      navigate(`/quiz/${id}/results`);
    } catch (err) {
      setSubmitError(err.response?.data?.error || err.response?.data?.message || 'فشل إرسال الإجابات. حاول مرة أخرى.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner />;
  if (error)   return <ErrorMessage message={error} />;
  if (!quiz)   return null;

  const question = quiz.questions[current];

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* عنوان الكويز والعداد البسيط */}
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-gray-800">{quiz.title}</h1>
        <span className="text-sm font-medium text-gray-500">
          السؤال {current + 1} من {quiz.questions.length}
        </span>
      </div>

      {submitError && (
        <div className="bg-red-50 text-red-500 p-4 rounded-xl text-sm border border-red-200">
          ⚠️ {submitError}
        </div>
      )}

      {/* بطاقة السؤال والخيارات */}
      <div className="card space-y-5">
        <div className="flex items-start gap-3">
          <span className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 text-sm font-bold flex items-center justify-center flex-shrink-0">
            {current + 1}
          </span>
          <p className="text-gray-800 font-medium leading-relaxed text-lg">
            {question.question || question.questionText}
          </p>
        </div>

        {/* قائمة الخيارات */}
        <div className="space-y-3">
          {question.options.map((option, i) => (
            <button
              key={i}
              onClick={() => handleAnswer(option)}
              className={`w-full text-right px-4 py-3.5 rounded-xl border-2 transition-all text-sm font-medium ${
                answers[current] === option
                  ? 'border-blue-500 bg-blue-50 text-blue-700'
                  : 'border-gray-200 hover:border-blue-300 hover:bg-blue-50 text-gray-700'
              }`}
            >
              <span className="inline-block w-6 h-6 rounded-full border-2 border-current ml-3 text-center leading-5 text-xs flex-shrink-0 inline-flex items-center justify-center">
                {['أ', 'ب', 'ج', 'د'][i]}
              </span>
              {option}
            </button>
          ))}
        </div>
      </div>

      {/* أزرار التنقل (السابق / التالي / تسليم) */}
      <div className="flex gap-3">
        {current > 0 && (
          <button onClick={() => setCurrent(p => p - 1)} className="btn-secondary flex-1">
            السابق
          </button>
        )}

        {current < quiz.questions.length - 1 ? (
          <button
            onClick={() => setCurrent(p => p + 1)}
            disabled={!answers[current]}
            className="btn-primary flex-1"
          >
            التالي
          </button>
        ) : (
          <button
            onClick={handleSubmit}
            disabled={submitting || answers.some(a => a === null)}
            className="btn-primary flex-1 bg-green-600 hover:bg-green-700"
          >
            {submitting ? 'جاري التصحيح...' : '✅ تسليم الإجابات'}
          </button>
        )}
      </div>

      {/* أرقام الأسئلة السريعة للتنقل المباشر */}
      <div className="flex flex-wrap gap-2 justify-center">
        {quiz.questions.map((_, i) => (
          <button
            key={i}
            onClick={() => setCurrent(i)}
            className={`w-8 h-8 rounded-full text-xs font-medium transition-all ${
              i === current
                ? 'bg-blue-600 text-white'
                : answers[i]
                  ? 'bg-green-100 text-green-700'
                  : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
            }`}
          >
            {i + 1}
          </button>
        ))}
      </div>
    </div>
  );
}
