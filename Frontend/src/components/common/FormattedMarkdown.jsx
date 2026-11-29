import { useMemo } from 'react';
import { marked } from 'marked';

// Configure marked options
marked.setOptions({
  gfm: true,
  breaks: true,
});

export default function FormattedMarkdown({ content, className = '' }) {
  const cleanHtml = useMemo(() => {
    if (!content) return '';
    // تنظيف صيغ LaTeX الرياضية مثل $2.7 \text{ g/cm}^3$ لتظهر أنيقة وبدون شحطات ورموز مشوهة
    let formatted = content
      .replace(/\$([^\$]+)\$/g, (match, formula) => {
        return formula.replace(/\\text\{([^}]+)\}/g, '$1').replace(/\\/g, '');
      });

    return marked.parse(formatted);
  }, [content]);

  return (
    <div
      className={`prose prose-invert prose-sm max-w-none text-inherit leading-relaxed font-sans ${className}`}
      dangerouslySetInnerHTML={{ __html: cleanHtml }}
    />
  );
}
