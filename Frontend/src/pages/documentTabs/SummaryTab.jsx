import { useState } from 'react';
import { generateSummary } from '../../api/aiApi';
import { LoadingSpinner } from '../../components/common/index.jsx';
import FormattedMarkdown from '../../components/common/FormattedMarkdown';
import { RefreshCw } from 'lucide-react';

export default function SummaryTab({ documentId, lang }) {
  const [summary, setSummary]     = useState('');
  const [loading, setLoading]     = useState(false);
  const [generated, setGenerated] = useState(false);

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const res = await generateSummary(documentId, lang);
      const summaryText = res.data?.data?.summary || res.data?.summary || '';
      setSummary(summaryText);
      setGenerated(true);
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'فشل توليد الملخص. حاول مرة أخرى.';
      setSummary(`❌ ${errorMsg}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-bold text-gray-800 text-lg">ملخص الوثيقة</h2>
          <p className="text-gray-400 text-sm">يولّد الذكاء الاصطناعي ملخصاً شاملاً ومنظماً للوثيقة</p>
        </div>
        <button onClick={handleGenerate} disabled={loading} className="btn-primary flex items-center gap-2">
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          {generated ? 'إعادة التوليد' : 'توليد الملخص'}
        </button>
      </div>

      {loading && <LoadingSpinner text="الذكاء الاصطناعي يُنشئ الملخص..." />}

      {summary && !loading && (
        <div className="bg-[#1e293b]/70 rounded-2xl p-6 text-gray-100 text-sm leading-relaxed border border-gray-700/50 shadow-md">
          <div dir={lang === 'en' ? 'ltr' : 'rtl'} className={lang === 'en' ? 'text-left' : 'text-right'}>
            <FormattedMarkdown content={summary} className="text-gray-200" />
          </div>
        </div>
      )}

      {!summary && !loading && (
        <div className="text-center py-12 text-gray-400">
          <span className="text-4xl block mb-3">📋</span>
          <p>اضغط على "توليد الملخص" للبدء</p>
        </div>
      )}
    </div>
  );
}

