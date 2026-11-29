import { useState, useEffect } from 'react';
import { getFlashcards, toggleFavorite, deleteFlashcard } from '../api/flashcardApi';
import { LoadingSpinner, ErrorMessage, EmptyState } from '../components/common/index.jsx';
import { Star, Trash2, Folder, BookOpen, ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';

/**
 * مكون البطاقة الواحدة داخل المادة
 */
function FlashcardCard({ card, onToggleFav, onDelete }) {
  const [isFlipped, setIsFlipped] = useState(false);

  return (
    <div
      className="flip-card h-52 cursor-pointer select-none"
      onClick={() => setIsFlipped(!isFlipped)}
    >
      <div className={`flip-card-inner h-full ${isFlipped ? 'flipped' : ''}`}>
        {/* وجه البطاقة (السؤال) */}
        <div className="flip-card-front bg-gradient-to-br from-blue-600 to-indigo-700 flex flex-col justify-between p-5 text-white shadow-lg rounded-2xl">
          <div className="flex items-start justify-between">
            <span className="text-xs bg-white/20 px-2.5 py-1 rounded-full uppercase tracking-wider font-semibold">
              سؤال ❓
            </span>

            {/* أزرار الإجراءات */}
            <div className="flex gap-1" onClick={e => e.stopPropagation()}>
              <button
                onClick={() => onToggleFav(card._id)}
                className={`p-1.5 rounded-lg transition-all ${
                  card.isFavorite
                    ? 'text-yellow-300 bg-white/20'
                    : 'text-white/50 hover:text-yellow-300 hover:bg-white/10'
                }`}
                title="تفضيل"
              >
                <Star className="w-4 h-4" fill={card.isFavorite ? 'currentColor' : 'none'} />
              </button>
              <button
                onClick={() => onDelete(card._id)}
                className="p-1.5 rounded-lg text-white/50 hover:text-red-300 hover:bg-white/10 transition-all"
                title="حذف"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          <p className="text-center font-medium leading-relaxed flex-1 flex items-center justify-center text-sm md:text-base px-2">
            {card.question}
          </p>

          <p className="text-xs text-center text-white/60">
            اضغط للقلب وعرض الإجابة 🔄
          </p>
        </div>

        {/* ظهر البطاقة (الإجابة) */}
        <div className="flip-card-back bg-gradient-to-br from-emerald-600 to-teal-700 flex flex-col justify-between p-5 text-white shadow-lg rounded-2xl">
          <div className="flex items-start justify-between">
            <span className="text-xs bg-white/20 px-2.5 py-1 rounded-full uppercase tracking-wider font-semibold">
              الإجابة 💡
            </span>
          </div>

          <p className="text-center leading-relaxed font-medium flex-1 flex items-center justify-center text-sm md:text-base px-2">
            {card.answer}
          </p>

          <p className="text-xs text-center text-white/60">
            اضغط للعودة للسؤال 🔄
          </p>
        </div>
      </div>
    </div>
  );
}

/**
 * الصفحة الرئيسية للبطاقات التعليمية بنظام المجلدات / المواد الدراسية
 */
export default function FlashcardsPage() {
  const [decks, setDecks]                   = useState([]);      // المواد / المجموعات
  const [selectedDeckId, setSelectedDeckId] = useState(null);  // المادة المختارة حالياً
  const [loading, setLoading]               = useState(true);
  const [error, setError]                   = useState('');
  const [subFilter, setSubFilter]           = useState('all');   // 'all' أو 'favorites' داخل المادة

  // 1. جلب مجموعات البطاقات مجمعة حسب المستند
  useEffect(() => {
    getFlashcards()
      .then(res => {
        const raw = res.data?.data || res.data?.flashcards || [];
        
        // تجميع البطاقات حسب Document
        const decksMap = new Map();

        if (Array.isArray(raw)) {
          raw.forEach(item => {
            const docId = item.documentId?._id || item.documentId || 'unknown';
            const docTitle = item.documentId?.title || 'وثيقة عامة';

            if (!decksMap.has(docId)) {
              decksMap.set(docId, {
                docId,
                title: docTitle,
                cards: []
              });
            }

            const deck = decksMap.get(docId);
            if (item.cards && Array.isArray(item.cards)) {
              item.cards.forEach(c => {
                deck.cards.push({
                  ...c,
                  isFavorite: c.isStarred,
                  document: { _id: docId, title: docTitle }
                });
              });
            } else if (item.question && item.answer) {
              deck.cards.push({
                ...item,
                isFavorite: item.isStarred ?? item.isFavorite,
                document: { _id: docId, title: docTitle }
              });
            }
          });
        }

        setDecks(Array.from(decksMap.values()));
      })
      .catch(() => setError('فشل تحميل البطاقات التعليمية'))
      .finally(() => setLoading(false));
  }, []);

  // تبديل المفضلة
  const handleToggleFav = async (cardId) => {
    await toggleFavorite(cardId);
    setDecks(prev =>
      prev.map(deck => ({
        ...deck,
        cards: deck.cards.map(c =>
          c._id === cardId ? { ...c, isFavorite: !c.isFavorite } : c
        )
      }))
    );
  };

  // حذف بطاقة
  const handleDelete = async (cardId) => {
    if (!confirm('هل أنت متأكد من حذف هذه البطاقة؟')) return;
    await deleteFlashcard(cardId);
    setDecks(prev =>
      prev.map(deck => ({
        ...deck,
        cards: deck.cards.filter(c => c._id !== cardId)
      }))
    );
  };

  if (loading) return <LoadingSpinner />;
  if (error)   return <ErrorMessage message={error} />;

  // المادة المختارة حالياً
  const currentDeck = decks.find(d => d.docId === selectedDeckId);
  const totalCardsCount = decks.reduce((sum, d) => sum + d.cards.length, 0);

  // ==========================================
  // العرض الأول: قائمة المجلدات والمواد (Decks List)
  // ==========================================
  if (!selectedDeckId || !currentDeck) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">البطاقات التعليمية</h1>
          <p className="text-gray-500 text-sm mt-1">
            اختر المادة أو الوثيقة للبدء في مراجعة بطاقاتها ({totalCardsCount} بطاقة في {decks.length} ملفات)
          </p>
        </div>

        {decks.length === 0 || totalCardsCount === 0 ? (
          <EmptyState
            icon="🃏"
            title="لا توجد بطاقات تعليمية بعد"
            description="ادخل على أي وثيقة من صفحة الوثائق واضغط على 'توليد بطاقات جديدة' لتظهر هنا مرتبة حسب المادة"
          />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {decks.map(deck => {
              const totalCards = deck.cards.length;
              const favCount = deck.cards.filter(c => c.isFavorite).length;

              return (
                <div
                  key={deck.docId}
                  onClick={() => {
                    setSelectedDeckId(deck.docId);
                    setSubFilter('all');
                  }}
                  className="card group cursor-pointer hover:shadow-md hover:border-blue-300 transition-all border border-gray-100 flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-xl group-hover:scale-110 transition-transform">
                        <Folder className="w-6 h-6" />
                      </div>
                      <span className="text-xs bg-gray-100 text-gray-600 px-2.5 py-1 rounded-full font-medium">
                        {totalCards} بطاقة
                      </span>
                    </div>

                    <div>
                      <h2 className="font-bold text-gray-800 text-lg group-hover:text-blue-600 transition-colors line-clamp-1">
                        {deck.title}
                      </h2>
                      <p className="text-xs text-gray-400 mt-1">
                        انقر لفتح واستعراض بطاقات هذه المادة
                      </p>
                    </div>
                  </div>

                  <div className="pt-4 mt-4 border-t border-gray-100 flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1 text-yellow-600 font-medium">
                      <Star className="w-3.5 h-3.5" fill="currentColor" /> {favCount} مفضلة
                    </span>
                    <span className="text-blue-600 font-semibold group-hover:underline flex items-center gap-1">
                      فتح المجلد <ChevronLeft className="w-4 h-4" />
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // ==========================================
  // العرض الثاني: داخل مجلد المادة المحددة (Deck Inner View)
  // ==========================================
  const displayCards = subFilter === 'favorites'
    ? currentDeck.cards.filter(c => c.isFavorite)
    : currentDeck.cards;

  const favCountInDeck = currentDeck.cards.filter(c => c.isFavorite).length;

  return (
    <div className="space-y-6">
      {/* الشريط العلوي مع زر الرجوع وخيارات الفلترة */}
      <div className="flex items-center justify-between flex-wrap gap-4 bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setSelectedDeckId(null)}
            className="p-2 rounded-xl bg-gray-50 hover:bg-gray-100 text-gray-600 transition-colors flex items-center gap-1 text-sm font-medium"
            title="رجوع لجميع المواد"
          >
            <ArrowRight className="w-4 h-4" />
            <span className="hidden sm:inline">جميع المواد</span>
          </button>
          <div>
            <h1 className="text-lg font-bold text-gray-800 line-clamp-1">
              {currentDeck.title}
            </h1>
            <p className="text-xs text-gray-400">
              {currentDeck.cards.length} بطاقة إجمالاً في هذا الملف
            </p>
          </div>
        </div>

        {/* فلاتر: الكل أو المفضلة داخل هذا الملف */}
        <div className="flex gap-2 bg-gray-50 p-1 rounded-xl">
          <button
            onClick={() => setSubFilter('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              subFilter === 'all'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            الكل ({currentDeck.cards.length})
          </button>
          <button
            onClick={() => setSubFilter('favorites')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1 ${
              subFilter === 'favorites'
                ? 'bg-yellow-500 text-white shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <Star className="w-3.5 h-3.5" fill={subFilter === 'favorites' ? 'currentColor' : 'none'} />
            المفضلة ({favCountInDeck})
          </button>
        </div>
      </div>

      {/* شبكة البطاقات لهذا الملف */}
      {displayCards.length === 0 ? (
        <EmptyState
          icon={subFilter === 'favorites' ? '⭐' : '🃏'}
          title={subFilter === 'favorites' ? 'لا توجد بطاقات مفضلة في هذا الملف' : 'لا توجد بطاقات'}
          description="اضغط على أيقونة النجمة ⭐ على أي بطاقة لإضافتها إلى المفضلة"
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {displayCards.map(card => (
            <FlashcardCard
              key={card._id}
              card={card}
              onToggleFav={handleToggleFav}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}
