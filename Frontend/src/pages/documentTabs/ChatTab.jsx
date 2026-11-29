import { useState, useEffect, useRef } from 'react';
import { sendChatMessage, getChatHistory } from '../../api/aiApi';
import { LoadingSpinner } from '../../components/common/index.jsx';
import FormattedMarkdown from '../../components/common/FormattedMarkdown';
import { Send } from 'lucide-react';

export default function ChatTab({ document, lang }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput]       = useState('');
  const [sending, setSending]   = useState(false);
  const [loaded, setLoaded]     = useState(false);
  const bottomRef = useRef(null);

  // جلب سجل المحادثات السابق عند فتح الصفحة
  useEffect(() => {
    getChatHistory(document._id)
      .then(res => {
        const history = res.data?.data || res.data?.messages || [];
        setMessages(history);
        setLoaded(true);
      })
      .catch(() => setLoaded(true));
  }, [document._id]);

  // تمرير الشاشة تلقائياً للأسفل عند وصول رسالة جديدة
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || sending) return;
    const userMsg = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setSending(true);

    try {
      const res = await sendChatMessage({ documentId: document._id, message: userMsg, lang });
      const answer = res.data?.data?.answer || res.data?.response || res.data?.answer || '';
      setMessages(prev => [...prev, { role: 'assistant', content: answer }]);
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'حدث خطأ، حاول مجدداً.';
      setMessages(prev => [...prev, { role: 'assistant', content: `❌ ${errorMsg}` }]);
    } finally {
      setSending(false);
    }
  };

  if (!loaded) return <LoadingSpinner text="تحميل المحادثة..." />;

  return (
    <div className="card p-0 flex flex-col" style={{ height: '65vh' }}>
      {/* منطقة عرض الرسائل */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center text-gray-400">
            <span className="text-4xl mb-3">💬</span>
            <p className="font-medium">ابدأ المحادثة مع الذكاء الاصطناعي</p>
            <p className="text-sm mt-1">اسألني أي سؤال عن هذه الوثيقة</p>
          </div>
        )}

        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] rounded-2xl px-5 py-3.5 text-sm leading-relaxed shadow-sm ${
              msg.role === 'user'
                ? 'bg-blue-600 text-white rounded-tr-sm'
                : 'bg-gray-100 text-gray-800 rounded-tl-sm'
            }`}>
              {msg.role === 'user' ? (
                <div className="whitespace-pre-wrap">{msg.content}</div>
              ) : (
                <FormattedMarkdown content={msg.content} />
              )}
            </div>
          </div>
        ))}

        {sending && (
          <div className="flex justify-start">
            <div className="bg-gray-100 rounded-2xl rounded-tl-sm px-4 py-3">
              <div className="flex gap-1">
                {[0, 1, 2].map(i => (
                  <div
                    key={i}
                    className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                    style={{ animationDelay: `${i * 0.15}s` }}
                  />
                ))}
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* حقل إدخال الرسالة */}
      <div className="border-t border-gray-100 p-3 flex gap-2">
        <input
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && !e.shiftKey && handleSend()}
          placeholder="اكتب سؤالك هنا..."
          disabled={sending}
          className="input-field flex-1"
        />
        <button
          onClick={handleSend}
          disabled={!input.trim() || sending}
          className="btn-primary px-4 flex items-center gap-2"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

