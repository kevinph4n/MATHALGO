import React from 'react';
import { AI_USE_LABELS } from '../../lib/articleWorkflow';
import MathText from './MathText';
import styles from './styles.module.css';

// khai báo của tác giả ở đầu bài: đóng góp, mức dùng AI, công cụ (bài cũ chưa khai thì kg hiện)
export default function DeclarationBox({ article }) {
  const contribution = String(article.contribution ?? '').trim();
  const aiUse = String(article.ai_use ?? '').trim();
  const aiDetail = String(article.ai_detail ?? '').trim();
  const tools = String(article.tools_detail ?? '').trim();
  if (!contribution && !aiUse) return null;

  return (
    <section className={styles.declaration} aria-label="Khai báo của tác giả">
      <div className={styles.abstractLabel}>Khai báo của tác giả</div>
      <dl className={styles.declarationList}>
        {contribution && (
          <>
            <dt>Đóng góp</dt>
            <dd>
              <MathText text={contribution} sidenotes={false} />
            </dd>
          </>
        )}
        {aiUse && (
          <>
            <dt>Dùng AI</dt>
            <dd>
              <span className={styles[`aiBadge_${aiUse}`] || styles.aiBadge_none}>{AI_USE_LABELS[aiUse] || aiUse}</span>
              {aiUse !== 'none' && aiDetail && (
                <>
                  {' · '}
                  <MathText text={aiDetail} sidenotes={false} />
                </>
              )}
            </dd>
          </>
        )}
        {tools && (
          <>
            <dt>Công cụ</dt>
            <dd>
              <MathText text={tools} sidenotes={false} />
            </dd>
          </>
        )}
      </dl>
    </section>
  );
}
