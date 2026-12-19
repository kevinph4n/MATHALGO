import React from 'react';
import clsx from 'clsx';
import { formatCount } from '../../lib/articleFormat';
import {
  AI_DETAIL_MAX,
  AI_USE_OPTIONS,
  CONTRIBUTION_MAX,
  CONTRIBUTION_MIN,
  TOOLS_DETAIL_MAX,
} from '../../lib/articleWorkflow';
import styles from './styles.module.css';

// khai báo AI + tuyên bố đóng góp: bắt buộc khi gửi duyệt (trừ Thông báo), hiện công khai ở đầu bài
// form: { ai_use, ai_detail, tools_detail, contribution, sources_confirmed }, onChange(field, value)
export default function DeclarationForm({ form, onChange }) {
  const usesAi = form.ai_use && form.ai_use !== 'none';
  const contributionLength = form.contribution.trim().length;

  return (
    <fieldset className={styles.declaration}>
      <legend className={styles.label}>Khai báo (bắt buộc khi gửi duyệt, hiện công khai ở đầu bài)</legend>

      <div className={styles.field}>
        <span className={styles.label}>Mức dùng AI</span>
        <div className={styles.aiOptions} role="radiogroup" aria-label="Mức dùng AI">
          {AI_USE_OPTIONS.map((option) => (
            <label key={option.value} className={clsx(styles.aiOption, form.ai_use === option.value && styles.aiOptionOn)}>
              <input
                type="radio"
                name="ai_use"
                value={option.value}
                checked={form.ai_use === option.value}
                onChange={() => onChange('ai_use', option.value)}
              />
              <span>
                <strong>{option.label}</strong>
                <span className={styles.aiHelp}>{option.help}</span>
              </span>
            </label>
          ))}
        </div>
      </div>

      {usesAi && (
        <label className={styles.field}>
          <span className={styles.label}>Dùng AI nào, vào phần nào</span>
          <textarea
            className={styles.input}
            rows={2}
            value={form.ai_detail}
            maxLength={AI_DETAIL_MAX}
            onChange={(event) => onChange('ai_detail', event.target.value)}
            placeholder="Claude: sửa câu chữ mục 2, viết lại hàm đo thời gian ở mục 4. Mọi chứng minh tự viết."
          />
          <span className={styles.counter}>
            {form.ai_detail.length}/{AI_DETAIL_MAX}
          </span>
        </label>
      )}

      <label className={styles.field}>
        <span className={styles.label}>Công cụ khác (không bắt buộc)</span>
        <input
          className={styles.input}
          type="text"
          value={form.tools_detail}
          maxLength={TOOLS_DETAIL_MAX}
          onChange={(event) => onChange('tools_detail', event.target.value)}
          placeholder="Python 3.12 chạy thực nghiệm mục 4, Desmos vẽ hình 2"
        />
      </label>

      <label className={styles.field}>
        <span className={styles.label}>Tuyên bố đóng góp</span>
        <textarea
          className={styles.input}
          rows={3}
          value={form.contribution}
          maxLength={CONTRIBUTION_MAX}
          onChange={(event) => onChange('contribution', event.target.value)}
          placeholder="Phần nào tổng hợp từ đâu, phần nào là của bạn. Ví dụ: Mục 1–2 tổng hợp từ [Roughgarden 2017]. Chứng minh Định lý 3.1 do tác giả trình bày lại. Thực nghiệm mục 4 do tác giả tự chạy."
        />
        <span className={styles.counter}>
          {formatCount(form.contribution.length)}/{formatCount(CONTRIBUTION_MAX)}
          {contributionLength < CONTRIBUTION_MIN && ` · tối thiểu ${CONTRIBUTION_MIN} ký tự`}
        </span>
      </label>

      <label className={styles.checkLine}>
        <input
          type="checkbox"
          checked={Boolean(form.sources_confirmed)}
          onChange={(event) => onChange('sources_confirmed', event.target.checked)}
        />
        <span>
          Tôi đã ghi nguồn cho mọi nội dung, hình ảnh, code không phải do tôi làm, và khai báo trên là đúng.
        </span>
      </label>
    </fieldset>
  );
}
