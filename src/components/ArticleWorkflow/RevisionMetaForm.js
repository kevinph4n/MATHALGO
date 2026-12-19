import React from 'react';
import clsx from 'clsx';
import { BUMP_OPTIONS, CHANGELOG_MAX, CHANGELOG_MIN, nextVersion } from '../../lib/articleWorkflow';
import styles from './styles.module.css';

// bản sửa của bài đã đăng: loại sửa (semver) + 1 dòng changelog, hiện công khai cuối bài
export default function RevisionMetaForm({ currentVersion, bump, changelog, onChange }) {
  return (
    <fieldset className={styles.declaration}>
      <legend className={styles.label}>
        Phiên bản mới (đang đăng: v{currentVersion || '1.0.0'}
        {bump ? ` → v${nextVersion(currentVersion, bump)}` : ''})
      </legend>

      <div className={styles.aiOptions} role="radiogroup" aria-label="Loại sửa">
        {BUMP_OPTIONS.map((option) => (
          <label key={option.value} className={clsx(styles.aiOption, bump === option.value && styles.aiOptionOn)}>
            <input
              type="radio"
              name="bump"
              value={option.value}
              checked={bump === option.value}
              onChange={() => onChange('bump', option.value)}
            />
            <span>
              <strong>
                {option.label} · v{nextVersion(currentVersion, option.value)}
              </strong>
              <span className={styles.aiHelp}>{option.help}</span>
            </span>
          </label>
        ))}
      </div>

      <label className={styles.field} style={{ marginTop: '0.75rem' }}>
        <span className={styles.label}>Changelog (1 dòng, hiện công khai)</span>
        <input
          className={styles.input}
          type="text"
          value={changelog}
          maxLength={CHANGELOG_MAX}
          onChange={(event) => onChange('changelog', event.target.value)}
          placeholder="Sửa chứng minh Bổ đề 2.1 (thiếu trường hợp n lẻ), thêm ví dụ ở mục 3."
        />
        <span className={styles.counter}>
          {changelog.length}/{CHANGELOG_MAX}
          {changelog.trim().length < CHANGELOG_MIN && ` · tối thiểu ${CHANGELOG_MIN} ký tự`}
        </span>
      </label>
    </fieldset>
  );
}
