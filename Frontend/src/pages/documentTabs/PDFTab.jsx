export default function PDFTab({ document }) {
  // تنظيف مسار الملف ليعمل بشكل صحيح مع الـ iframe و Vite proxy
  const filePath = document.filePath.replace(/\\/g, '/');
  const normalizedPath = filePath.includes('uploads/')
    ? filePath.substring(filePath.indexOf('uploads/'))
    : filePath;

  return (
    <div className="card p-0 overflow-hidden" style={{ height: '70vh' }}>
      <iframe
        src={`/${normalizedPath}`}
        title={document.title}
        className="w-full h-full border-0"
      />
    </div>
  );
}

