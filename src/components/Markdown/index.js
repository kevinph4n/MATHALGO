import React from 'react';
import { parseBlocks, parseInline } from '../../lib/markdown';
import { LINK_BLOCK_REASONS } from '../../lib/linkSafety';

// tokens -> react elements (text is always escaped by react)
// showHost: hiện tên miền cạnh link ngoài (bài viết) để người đọc biết link dẫn đi đâu
// renderText(value, key): cách vẽ 1 đoạn chữ thường (MathText dùng để đổi ký hiệu giữ chỗ về công thức / link...)
function renderTokens(tokens, keyPrefix = 'm', showHost = false, renderText = null) {
  return tokens.map((token, i) => {
    const key = `${keyPrefix}${i}`;
    switch (token.type) {
      case 'bold':
        return <strong key={key}>{renderTokens(token.children, key, showHost, renderText)}</strong>;
      case 'italic':
        return <em key={key}>{renderTokens(token.children, key, showHost, renderText)}</em>;
      case 'boldItalic':
        return (
          <strong key={key}>
            <em>{renderTokens(token.children, key, showHost, renderText)}</em>
          </strong>
        );
      case 'code':
        return <code key={key}>{token.value}</code>;
      case 'link':
        return (
          <React.Fragment key={key}>
            <a href={token.href} target="_blank" rel="noopener noreferrer nofollow ugc" title={token.href}>
              {renderTokens(token.children, key, false, renderText)}
            </a>
            {showHost && token.host && <span className="ma-link-host"> ↗ {token.host}</span>}
          </React.Fragment>
        );
      case 'blockedLink':
        return (
          <span key={key} className="ma-link-blocked" title={`Link bị chặn: ${LINK_BLOCK_REASONS[token.reason] || ''}`}>
            {renderTokens(token.children, key, false, renderText)} (link bị chặn)
          </span>
        );
      default:
        return renderText ? renderText(token.value, key) : <React.Fragment key={key}>{token.value}</React.Fragment>;
    }
  });
}

// inline markdown: **bold**, *italic*, ***bold italic*** (+ code / links when enabled)
export function InlineMarkdown({ text, links = false, code = false, showHost = false, renderText = null }) {
  return <>{renderTokens(parseInline(text, { links, code }), 'm', showHost, renderText)}</>;
}

// block markdown: paragraphs, line breaks, "- " lists, inline formatting, https links
export default function Markdown({ text, className }) {
  const blocks = parseBlocks(text);
  if (blocks.length === 0) return null;

  return (
    <div className={className}>
      {blocks.map((block, i) =>
        block.type === 'list' ? (
          <ul key={i}>
            {block.items.map((item, j) => (
              <li key={j}>
                <InlineMarkdown text={item} links code />
              </li>
            ))}
          </ul>
        ) : (
          <p key={i}>
            {block.lines.map((line, j) => (
              <React.Fragment key={j}>
                {j > 0 && <br />}
                <InlineMarkdown text={line} links code />
              </React.Fragment>
            ))}
          </p>
        ),
      )}
    </div>
  );
}
