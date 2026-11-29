import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getDocuments, uploadDocument, deleteDocument } from '../api/documentApi';
import { LoadingSpinner, ErrorMessage, EmptyState, Modal } from '../components/common/index.jsx';
import { Upload, Trash2, FileText, Plus } from 'lucide-react';

export default function DocumentsPage() {
  // 1. حالات الذاكرة (States)
  const [documents, setDocuments]   = useState([]);    // قائمة ملفات الـ PDF
  const [loading, setLoading]       = useState(true);  // حالة التحميل
  const [error, setError]           = useState('');    // رسالة الخطأ
  const [showUpload, setShowUpload] = useState(false); // فتح/إغلاق نافذة الرفع
  const [deleting, setDeleting]     = useState(null);  // معرف الوثيقة التي يتم حذفها حالياً

  // 2. دالة جلب الوثائق من الباك إند
  const fetchDocuments = () => {
    setLoading(true);
    getDocuments()
      .then(res => {
        // يدعم إرجاع مصفوفة مباشرة أو كائن بداخله documents أو data
        const list = Array.isArray(res.data) ? res.data : (res.data.documents || res.data.data || []);
        setDocuments(list);
      })
      .catch(() => setError('فشل تحميل الوثائق'))
      .finally(() => setLoading(false));
  };

  // 3. استدعاء جلب الوثائق تلقائياً عند فتح الصفحة
  useEffect(() => {
    fetchDocuments();
  }, []);

  // 4. دالة حذف وثيقة
  const handleDelete = async (id) => {
    if (!confirm('هل أنت متأكد من حذف هذه الوثيقة؟')) return;
    setDeleting(id);
    setError('');
    try {
      await deleteDocument(id);
      // تحديث القائمة محلياً بحذف الوثيقة دون الحاجة لإعادة تحميل الصفحة كاملة
      setDocuments(prev => prev.filter(d => d._id !== id));
    } catch (err) {
      setError(err.response?.data?.message || 'فشل حذف الوثيقة، يرجى المحاولة لاحقاً.');
    } finally {
      setDeleting(null);
    }
  };

  // دالة مساعدة لتنسيق حجم الملف إلى KB أو MB
  const formatSize = (bytes) => {
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
    return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
  };

  // دالة مساعدة لتنسيق التاريخ بالعربية
  const formatDate = (date) =>
    new Date(date).toLocaleDateString('ar-SA', { year: 'numeric', month: 'short', day: 'numeric' });

  if (loading) return <LoadingSpinner />;
  if (error)   return <ErrorMessage message={error} onRetry={fetchDocuments} />;

  return (
    <div className="space-y-6">
      {/* شريط العنوان وزر رفع وثيقة */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">وثائقي</h1>
          <p className="text-gray-500 text-sm mt-1">{documents.length} وثيقة مرفوعة</p>
        </div>
        <button onClick={() => setShowUpload(true)} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" />
          رفع وثيقة
        </button>
      </div>

      {/* في حال عدم وجود وثائق بعد */}
      {documents.length === 0 ? (
        <EmptyState
          icon="📄"
          title="لا توجد وثائق بعد"
          description="ارفع أول وثيقة PDF وابدأ الدراسة مع الذكاء الاصطناعي"
          action={
            <button onClick={() => setShowUpload(true)} className="btn-primary flex items-center gap-2">
              <Upload className="w-4 h-4" /> رفع وثيقة
            </button>
          }
        />
      ) : (
        /* شبكة عرض كروت الوثائق */
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {documents.map(doc => (
            <div key={doc._id} className="card hover:shadow-md transition-shadow group">
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 bg-red-50 rounded-xl flex items-center justify-center">
                  <FileText className="w-6 h-6 text-red-500" />
                </div>
                {/* زر الحذف */}
                <button
                  onClick={() => handleDelete(doc._id)}
                  disabled={deleting === doc._id}
                  className="p-1.5 rounded-lg hover:bg-red-50 text-red-400 hover:text-red-600 transition-colors"
                  title="حذف الوثيقة"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              {/* رابط يفتح صفحة تفاصيل الوثيقة للدراسة */}
              <Link to={`/documents/${doc._id}`}>
                <h3 className="font-semibold text-gray-800 hover:text-blue-600 transition-colors line-clamp-2 mb-2">
                  {doc.title}
                </h3>
              </Link>

              <div className="flex items-center justify-between text-xs text-gray-400 mt-3 pt-3 border-t border-gray-50">
                <span>{formatSize(doc.fileSize)}</span>
                <span>{formatDate(doc.createdAt)}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* نافذة الرفع المنبثقة Modal */}
      <UploadModal
        isOpen={showUpload}
        onClose={() => setShowUpload(false)}
        onSuccess={() => { setShowUpload(false); fetchDocuments(); }}
      />
    </div>
  );
}

/**
 * نافذة الرفع المنبثقة: اختيار ملف وتحديد عنوانه وإرساله كـ FormData للباك إند
 */
function UploadModal({ isOpen, onClose, onSuccess }) {
  const [file, setFile]           = useState(null);
  const [title, setTitle]         = useState('');
  const [uploading, setUploading] = useState(false);
  const [error, setError]         = useState('');

  // عند اختيار المستخدم لملف PDF
  const handleFileChange = (e) => {
    const f = e.target.files[0];
    if (f) {
      setFile(f);
      setTitle(f.name.replace('.pdf', ''));
      setError('');
    }
  };

  // دالة إرسال الملف للباك إند
  const handleUpload = async () => {
    if (!file) return setError('يرجى اختيار ملف PDF');

    // التحقق من الحجم قبل الإرسال (10MB كما في الباك إند)
    const MAX_SIZE = 10 * 1024 * 1024;
    if (file.size > MAX_SIZE) {
      return setError('حجم الملف يتجاوز الحد المسموح به في السيرفر (10MB)');
    }

    const formData = new FormData();
    formData.append('file', file);
    formData.append('title', title || file.name);

    setUploading(true);
    try {
      await uploadDocument(formData);
      setFile(null);
      setTitle('');
      onSuccess();
    } catch (err) {
      setError(err.response?.data?.error || err.response?.data?.message || 'فشل رفع الملف');
    } finally {
      setUploading(false);
    }
  };

  const handleClose = () => {
    if (!uploading) {
      setFile(null);
      setTitle('');
      setError('');
      onClose();
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="رفع وثيقة جديدة">
      <div className="space-y-4">
        {/* منطقة اختيار وسحب الملف */}
        <label className="block">
          <div className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors ${
            file ? 'border-blue-400 bg-blue-50' : 'border-gray-200 hover:border-blue-300 hover:bg-blue-50'
          }`}>
            <input type="file" accept=".pdf" onChange={handleFileChange} className="hidden" />
            {file ? (
              <div>
                <p className="text-2xl mb-2">📄</p>
                <p className="font-medium text-blue-600 text-sm">{file.name}</p>
                <p className="text-xs text-gray-400 mt-1">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
              </div>
            ) : (
              <div>
                <Upload className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500 text-sm">اضغط لاختيار ملف PDF</p>
                <p className="text-xs text-gray-400 mt-1">الحد الأقصى: 10MB</p>
              </div>
            )}
          </div>
        </label>

        {/* حقل تعديل عنوان الوثيقة */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">عنوان الوثيقة</label>
          <input
            type="text"
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="أدخل عنواناً للوثيقة"
            className="input-field"
          />
        </div>

        {error && (
          <p className="text-red-500 text-sm bg-red-50 px-4 py-2 rounded-lg">{error}</p>
        )}

        {uploading && (
          <div className="flex items-center gap-3 text-blue-600 text-sm">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600" />
            جاري الرفع واستخراج النص بواسطة الذكاء الاصطناعي...
          </div>
        )}

        <div className="flex gap-3 pt-2">
          <button
            onClick={handleUpload}
            disabled={!file || uploading}
            className="btn-primary flex-1 flex items-center justify-center gap-2"
          >
            <Upload className="w-4 h-4" />
            {uploading ? 'جاري الرفع...' : 'رفع الملف'}
          </button>
          <button onClick={handleClose} disabled={uploading} className="btn-secondary">
            إلغاء
          </button>
        </div>
      </div>
    </Modal>
  );
}
