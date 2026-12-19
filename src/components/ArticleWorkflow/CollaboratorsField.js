import React, { useState } from 'react';
import clsx from 'clsx';
import { supabase } from '../../supabaseClient';
import { COLLABORATORS_MAX } from '../../lib/articleWorkflow';
import { normalizeUsername, USERNAME_RE } from '../../lib/username';
import Avatar from '../Profile/Avatar';
import styles from './styles.module.css';

// new là vừa thêm, chưa lưu nên chưa gửi lời mời
const STATUS_TEXT = { new: 'chưa lưu', pending: 'chờ nhận lời', declined: 'đã từ chối' };

// cộng tác viên của bài, gõ username rồi bấm Thêm hoặc Enter, lúc lưu server kiểm lại lần nữa
// lưu xong mỗi người nhận 1 lời mời, phải chấp nhận thì tên mới hiện trong bài
// value là [{ username, name, avatar_url }]
export default function CollaboratorsField({ value, onChange, disabled = false }) {
  const [text, setText] = useState('');
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState('');
  const list = Array.isArray(value) ? value : [];
  const full = list.length >= COLLABORATORS_MAX;

  const add = async () => {
    const name = normalizeUsername(text).replace(/^@/, '');
    setError('');
    if (!name) return;
    if (!USERNAME_RE.test(name)) {
      setError('Username chỉ gồm chữ thường, số, "-" hoặc "_".');
      return;
    }
    if (list.some((item) => item.username === name)) {
      setError(`@${name} đã có trong danh sách.`);
      return;
    }
    if (full) {
      setError(`Tối đa ${COLLABORATORS_MAX} cộng tác viên.`);
      return;
    }
    setChecking(true);
    const { data, error: rpcError } = await supabase.rpc('find_collaborator', { p_username: name });
    setChecking(false);
    if (rpcError) {
      setError('Không kiểm được username. Bạn thử lại sau nha.');
      return;
    }
    if (!data) {
      setError(`Không có ai dùng username @${name}.`);
      return;
    }
    if (data.is_me) {
      setError('Bạn là tác giả rồi, không cần tự thêm mình.');
      return;
    }
    onChange([...list, { username: data.username, name: data.name, avatar_url: data.avatar_url }]);
    setText('');
  };

  const remove = (username) => {
    setError('');
    onChange(list.filter((item) => item.username !== username));
  };

  return (
    <div className={styles.field}>
      <span className={styles.label}>Cộng tác viên</span>
      <span className={styles.collabHelp}>
        Người cùng viết bài này. Bấm Lưu nháp hoặc Gửi duyệt thì họ nhận lời mời, họ chấp nhận thì tên mới hiện cạnh
        tên bạn trong bài. Tối đa {COLLABORATORS_MAX} người, phải có username.
      </span>

      {list.length > 0 && (
        <ul className={styles.collabList}>
          {list.map((item) => (
            <li key={item.username} className={styles.collabChip}>
              <Avatar src={item.avatar_url} name={item.name || item.username} size={22} />
              <span className={styles.collabName}>{item.name || item.username}</span>
              {item.name && item.name !== item.username && <span className={styles.collabUser}>@{item.username}</span>}
              {STATUS_TEXT[item.status || 'new'] && (
                <span className={clsx(styles.collabStatus, styles[`collab_${item.status || 'new'}`])}>
                  {STATUS_TEXT[item.status || 'new']}
                </span>
              )}
              <button
                type="button"
                className={styles.collabRemove}
                disabled={disabled}
                aria-label={`Bỏ @${item.username}`}
                onClick={() => remove(item.username)}>
                ×
              </button>
            </li>
          ))}
        </ul>
      )}

      {!full && (
        <div className={styles.collabAdd}>
          <input
            className={styles.input}
            type="text"
            value={text}
            disabled={disabled || checking}
            placeholder="Username của người cùng viết, ví dụ kevinph4n"
            autoComplete="off"
            spellCheck={false}
            onChange={(event) => {
              setText(event.target.value);
              setError('');
            }}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault();
                add();
              }
            }}
          />
          <button
            type="button"
            className="button button--secondary"
            disabled={disabled || checking || !text.trim()}
            onClick={add}>
            {checking ? 'Đang tìm…' : 'Thêm'}
          </button>
        </div>
      )}

      {error && <span className={styles.fieldWarn}>{error}</span>}
    </div>
  );
}
