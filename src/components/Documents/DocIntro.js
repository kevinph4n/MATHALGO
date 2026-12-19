import React from 'react';
import MathText from '../Articles/MathText';

// đoạn giới thiệu nhiều dòng: chuỗi (đoạn cách nhau bằng dòng trống) hoặc mảng các đoạn
// mỗi đoạn hỗ trợ **đậm**, *nghiêng*, $công thức$, [link](https://...) và link trong web [chữ](/duong-dan)
export function introParagraphs(value) {
  const list = Array.isArray(value) ? value : String(value ?? '').split(/\n\s*\n/);
  return list.map((p) => String(p ?? '').trim()).filter(Boolean);
}

export default function DocIntro({ value, className }) {
  const paragraphs = introParagraphs(value);
  if (paragraphs.length === 0) return null;
  return (
    <div className={className}>
      {paragraphs.map((text, i) => (
        <p key={i} style={{ whiteSpace: 'pre-line' }}>
          <MathText text={text} sidenotes={false} xrefs={false} />
        </p>
      ))}
    </div>
  );
}
