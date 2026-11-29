import { useState, useEffect } from 'react';
import { generateFlashcards } from '../../api/aiApi';
import { getFlashcards, toggleFavorite, deleteFlashcard } from '../../api/flashcardApi';
import { LoadingSpinner } from '../../components/common/index.jsx';
import { Star, Trash2, ChevronLeft, ChevronRight, RefreshCw } from 'lucide-react';

export default function FlashcardsTab({ documentId, lang }) {
  const [flashcards, setFlashcards] = useState([]);
  const [current, setCurrent]       = useState(0);
  const [flipped, setFlipped]       = useState(false);
  const [loading, setLoading]       = useState(false);
  const [generating, setGenerating] = useState(false);
  const [count, setCount]           = useState(10);
  const [genError, setGenError]     = useState('');

  const fetchFlashcards = () => {
    setLoading(true);
    getFlashcards(documentId)
      .then(res => {
        const raw = res.data?.data || res.data?.flashcards || [];
        // فحص إذا كانت البيانات مجموعة (Sets) بداخلها cards أو مصفوفة بطاقات مباشرة
        let cardsList = [];
        if (Array.isArray(raw)) {
          raw.forEach(item => {
            if (item.cards && Array.isArray(item.cards)) {
              cardsList.push(...item.cards.map(c => ({ ...c, isFavorite: c.isStarred })));
            } else {
              cardsList.push({ ...item, isFavorite: item.isStarred ?? item.isFavorite });
            }
          });
        }
        setFlashcards(cardsList);
        setCurrent(0);
        setFlipped(false);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchFlashcards();
  }, [documentId]);

  const handleGenerate = async () => {
    setGenerating(true);
    setGenError('');
    try {
      await generateFlashcards(documentId, count, lang);
      fetchFlashcards();
    } catch (err) {
      setGenError(err.response?.data?.message || 'فشل توليد البطاقات التعليمية');
    } finally {
      setGenerating(false);
    }
  };

  const handleToggleFav = async (id) => {
    await toggleFavorite(id);
    setFlashcards(prev =>
      prev.map(f => (f._id === id ? { ...f, isFavorite: !f.isFavorite } : f))
    );
  };

  const handleDelete = async (id) => {
    await deleteFlashcard(id);
    setFlashcards(prev => prev.filter(f => f._id !== id));
    if (current >= flashcards.length - 1) {
      setCurrent(Math.max(0, current - 1));
    }
  };

  const next = () => {
    setFlipped(false);
    setTimeout(() => setCurrent(p => (p + 1) % flashcards.length), 150);
  };

  const prev = () => {
    setFlipped(false);
    setTimeout(() => setCurrent(p => (p - 1 + flashcards.length) % flashcards.length), 150);
  };

  if (loading) return <LoadingSpinner />;

  const card = flashcards[current];

  return (
    <div className="space-y-4">
      {/* أدوات التحكم وتوليد البطاقات */}
      <div className="card flex flex-wrap items-center gap-3">
        <select
          value={count}
          onChange={e => setCount(+e.target.value)}
          className="input-field w-auto"
        >
          {[5, 10, 15, 20].map(n => (
            <option key={n} value={n}>
              {n} بطاقات
            </option>
          ))}
        </select>
        <button
          onClick={handleGenerate}
          disabled={generating}
          className="btn-primary flex items-center gap-2"
        >
          <RefreshCw className={`w-4 h-4 ${generating ? 'animate-spin' : ''}`} />
          {generating ? 'جاري التوليد...' : 'توليد بطاقات جديدة'}
        </button>
        {flashcards.length > 0 && (
          <span className="text-sm text-gray-400 mr-auto">{flashcards.length} بطاقة</span>
        )}
      </div>

      {genError && (
        <div className="bg-red-50 text-red-500 p-4 rounded-xl text-sm border border-red-200">
          ❌ {genError}
        </div>
      )}

      {/* عرض البطاقة */}
      {flashcards.length === 0 ? (
        <div className="card text-center py-12 text-gray-400">
          <span className="text-4xl block mb-3">🃏</span>
          <p>لا توجد بطاقات بعد — اضغط "توليد بطاقات جديدة"</p>
        </div>
      ) : (
        <div className="card space-y-4">
          {/* العداد وأزرار الإجراءات */}
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-500">
              بطاقة {current + 1} من {flashcards.length}
            </span>
            <div className="flex gap-2">
              <button
                onClick={() => handleToggleFav(card._id)}
                className={`p-1.5 rounded-lg transition-colors ${
                  card.isFavorite
                    ? 'text-yellow-500 bg-yellow-50'
                    : 'text-gray-400 hover:text-yellow-500'
                }`}
                title="تفضيل"
              >
                <Star className="w-5 h-5" fill={card.isFavorite ? 'currentColor' : 'none'} />
              </button>
              <button
                onClick={() => handleDelete(card._id)}
                className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 transition-colors"
                title="حذف"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* وجه البطاقة (تقليب عند الضغط) */}
          <div
            className="flip-card h-56 cursor-pointer"
            onClick={() => setFlipped(f => !f)}
          >
            <div className={`flip-card-inner h-full ${flipped ? 'flipped' : ''}`}>
              {/* وجه السؤال */}
              <div className="flip-card-front bg-gradient-to-br from-blue-500 to-blue-700 flex flex-col items-center justify-center p-6 text-white shadow-lg">
                <p className="text-xs opacity-75 mb-3 uppercase tracking-wider font-semibold">سؤال</p>
                <p className="text-center font-medium text-lg leading-relaxed">{card.question}</p>
                <p className="text-xs opacity-60 mt-4">اضغط لرؤية الإجابة 🔄</p>
              </div>

              {/* ظهر الإجابة */}
              <div className="flip-card-back bg-gradient-to-br from-emerald-500 to-green-700 flex flex-col items-center justify-center p-6 text-white shadow-lg">
                <p className="text-xs opacity-75 mb-3 uppercase tracking-wider font-semibold">إجابة</p>
                <p className="text-center text-lg leading-relaxed">{card.answer}</p>
              </div>
            </div>
          </div>

          {/* التنقل بين البطاقات */}
          <div className="flex items-center justify-between pt-2">
            <button onClick={prev} className="btn-secondary flex items-center gap-1">
              <ChevronRight className="w-4 h-4" /> السابق
            </button>
            <span className="text-xs text-gray-400">
              {current + 1} / {flashcards.length}
            </span>
            <button onClick={next} className="btn-secondary flex items-center gap-1">
              التالي <ChevronLeft className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

