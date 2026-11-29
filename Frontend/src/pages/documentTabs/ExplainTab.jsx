import { useState } from 'react';
import { explainConcept } from '../../api/aiApi';
import { LoadingSpinner } from '../../components/common/index.jsx';
import FormattedMarkdown from '../../components/common/FormattedMarkdown';

export default function ExplainTab({ documentId, lang }) {
  const [concept, setConcept]         = useState('');
  const [explanation, setExplanation] = useState('');
  const [loading, setLoading]         = useState(false);

  const handleExplain = async () => {
    if (!concept.trim()) return;
    setLoading(true);
    try {
      const res = await explainConcept(documentId, concept.trim(), lang);
      const explanationText = res.data?.data?.explanation || res.data?.explanation || '';
      setExplanation(explanationText);
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'فشل الشرح. حاول مرة أخرى.';
      setExplanation(`❌ ${errorMsg}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card space-y-4">
      <div>
        <h2 className="font-bold text-gray-800 text-lg">شرح مفهوم</h2>
        <p className="text-gray-400 text-sm">أدخل مفهوماً من الوثيقة وسيشرحه الذكاء الاصطناعي بالتفصيل</p>
      </div>

      <div className="flex gap-3">
        <input
          type="text"
          value={concept}
          onChange={e => setConcept(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleExplain()}
          placeholder="مثال: الذكاء الاصطناعي، الخوارزمية، ..."
          className="input-field flex-1"
        />
        <button onClick={handleExplain} disabled={!concept.trim() || loading} className="btn-primary px-5">
          {loading ? '...' : 'اشرح'}
        </button>
      </div>

      {loading && <LoadingSpinner text="الذكاء الاصطناعي يشرح المفهوم..." />}

      {explanation && !loading && (
        <div className="bg-[#1e293b]/70 rounded-2xl p-6 text-gray-100 text-sm leading-relaxed border border-blue-500/20 shadow-md">
          <p className="font-bold text-blue-400 text-base mb-4 flex items-center gap-2">
            <span>📌</span> شرح: {concept}
          </p>
          <div dir={lang === 'en' ? 'ltr' : 'rtl'} className={lang === 'en' ? 'text-left' : 'text-right'}>
            <FormattedMarkdown content={explanation} className="text-gray-200" />
          </div>
        </div>
      )}
    </div>
  );
}

