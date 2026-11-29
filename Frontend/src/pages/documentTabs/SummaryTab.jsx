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
        <div className="bg-gray-50 rounded-2xl p-6 text-gray-800 text-sm leading-relaxed border border-gray-100 shadow-sm">
          <FormattedMarkdown content={summary} />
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

