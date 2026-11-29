import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getDocument } from '../api/documentApi';
import { LoadingSpinner, ErrorMessage } from '../components/common/index.jsx';
import { ChevronRight } from 'lucide-react';

// استيراد التابات المنفصلة
import PDFTab from './documentTabs/PDFTab';
import ChatTab from './documentTabs/ChatTab';
import SummaryTab from './documentTabs/SummaryTab';
import ExplainTab from './documentTabs/ExplainTab';
import FlashcardsTab from './documentTabs/FlashcardsTab';
import QuizTab from './documentTabs/QuizTab';

const TABS = [
  { id: 'pdf',        label: '📄 الوثيقة' },
  { id: 'chat',       label: '💬 المحادثة' },
  { id: 'summary',    label: '📋 الملخص' },
  { id: 'explain',    label: '💡 شرح مفهوم' },
  { id: 'flashcards', label: '🃏 البطاقات' },
  { id: 'quiz',       label: '📝 الكويز' },
];

export default function DocumentDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [document, setDocument]   = useState(null);
  const [activeTab, setActiveTab] = useState('pdf');
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState('');
  const [lang, setLang]           = useState('ar');

  useEffect(() => {
    getDocument(id)
      .then(res => {
        const doc = res.data?.data || res.data?.document || res.data;
        if (doc) {
          setDocument(doc);
        } else {
          setError('الوثيقة غير موجودة');
        }
      })
      .catch(() => setError('الوثيقة غير موجودة'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <LoadingSpinner />;
  if (error)   return <ErrorMessage message={error} />;

  return (
    <div className="space-y-4">
      {/* رأس الصفحة مع خيار اللغة */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/documents')}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <ChevronRight className="w-5 h-5 text-gray-500" />
          </button>
          <div>
            <h1 className="text-xl font-bold text-gray-800 line-clamp-1">{document.title}</h1>
            <p className="text-xs text-gray-400">
              {(document.fileSize / 1024 / 1024).toFixed(2)} MB •{' '}
              {new Date(document.createdAt).toLocaleDateString('ar-SA')}
            </p>
          </div>
        </div>

        {/* محول لغة الردود */}
        <div className="flex items-center gap-1 bg-white p-1 rounded-xl shadow-sm border border-gray-100">
          <button
            onClick={() => setLang('ar')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              lang === 'ar' ? 'bg-blue-50 text-blue-600' : 'text-gray-400 hover:text-gray-600'
            }`}
          >
            العربية 🇸🇦
          </button>
          <button
            onClick={() => setLang('en')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              lang === 'en' ? 'bg-blue-50 text-blue-600' : 'text-gray-400 hover:text-gray-600'
            }`}
          >
            English 🇬🇧
          </button>
        </div>
      </div>

      {/* شريط التابات */}
      <div className="flex gap-1 overflow-x-auto pb-1 bg-white rounded-xl p-1.5 shadow-sm border border-gray-100">
        {TABS.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-shrink-0 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === tab.id
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* محتوى التاب النشط */}
      <div className="min-h-[500px]">
        {activeTab === 'pdf'        && <PDFTab document={document} />}
        {activeTab === 'chat'       && <ChatTab document={document} lang={lang} />}
        {activeTab === 'summary'    && <SummaryTab documentId={id} lang={lang} />}
        {activeTab === 'explain'    && <ExplainTab documentId={id} lang={lang} />}
        {activeTab === 'flashcards' && <FlashcardsTab documentId={id} lang={lang} />}
        {activeTab === 'quiz'       && <QuizTab documentId={id} navigate={navigate} lang={lang} />}
      </div>
    </div>
  );
}
