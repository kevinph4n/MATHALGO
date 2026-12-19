import React, { useEffect, useRef, useState } from 'react';
import { track } from '../lib/analytics';
import Layout from '@theme/Layout';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import { useHistory } from '@docusaurus/router';
import useAuthSession from '../components/Auth/useAuthSession';
import useMyProfile, { notifyProfileUpdated } from '../components/Profile/useMyProfile';
import Avatar from '../components/Profile/Avatar';
import { supabase } from '../supabaseClient';
import { NAME_MAX_LENGTH, sanitizeMultiline, sanitizeText } from '../lib/authValidation';
import { AVATARS, isOwnUpload } from '../lib/avatars';
import { AVATAR_INPUT_TYPES, AVATAR_MIN_PX, processAvatarFile, removeOldAvatars, uploadAvatar } from '../lib/avatarUpload';
import { BIO_MAX_LENGTH, DEGREES, SCHOOL_MAX_LENGTH } from '../lib/education';
import { USERNAME_MAX, normalizeUsername, profilePath, validateUsername } from '../lib/username';
import { withDevDetail } from '../lib/devError';
import styles from '../components/Auth/styles.module.css';
import profileStyles from '../components/Profile/styles.module.css';

// map database errors to safe messages
function describeSaveError(error) {
  const text = `${error?.message || ''} ${error?.details || ''}`;
  if (error?.code === '23505') return 'Username này có người dùng rồi.';
  if (text.includes('profiles_username_reserved')) return 'This username is reserved. Please choose another one.';
  if (text.includes('profiles_username_format')) return 'Username không hợp lệ.';
  if (text.includes('profiles_avatar_format')) return 'Ảnh đại diện không hợp lệ. Bạn chọn hoặc tải ảnh khác nha.';
  if (text.includes('profiles_details_lengths')) return 'Phần giới thiệu hoặc học vấn dài quá.';
  return withDevDetail('Chưa lưu được thay đổi. Bạn thử lại nha.', error);
}

// avatar upload errors
const UPLOAD_ERRORS = {
  type: 'Chỉ nhận ảnh JPG, PNG hoặc WebP.',
  size: 'Ảnh phải nhỏ hơn hoặc bằng 5 MB.',
  small: `The image must be at least ${AVATAR_MIN_PX}×${AVATAR_MIN_PX} px.`,
  decode: 'Không đọc được ảnh này. Bạn thử ảnh khác nha.',
};

// edit profile (settings)
export default function Profile() {
  const { session, ready } = useAuthSession();
  const history = useHistory();
  const userId = session?.user?.id;
  const { profile, loading: profileLoading, error: loadError } = useMyProfile(userId);

  const [username, setUsername] = useState('');
  const [fullName, setFullName] = useState('');
  const [avatar, setAvatar] = useState(null);
  const [uploaded, setUploaded] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const fileRef = useRef(null);
  const [bio, setBio] = useState('');
  const [degree, setDegree] = useState('');
  const [school, setSchool] = useState('');
  const [saving, setSaving] = useState(false);
  const [savedUsername, setSavedUsername] = useState('');
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    if (ready && !session) history.replace('/login?next=/profile');
  }, [ready, session, history]);

  useEffect(() => {
    if (!profile) return;
    setUsername(profile.username || '');
    setFullName(profile.full_name || '');
    setAvatar(profile.avatar_url || null);
    setUploaded(isOwnUpload(profile.avatar_url, userId) ? profile.avatar_url : null);
    setBio(profile.bio || '');
    setDegree(profile.education_degree || '');
    setSchool(profile.education_school || '');
    setSavedUsername(profile.username || '');
  }, [profile, userId]);

  useEffect(() => {
    if (loadError) setFeedback({ type: 'error', text: withDevDetail('Không tải được trang cá nhân. Bạn thử lại nha.', loadError) });
  }, [loadError]);

  const usernameError = validateUsername(username);

  // own avatar: processed in the browser -> storage, saved with the form
  const handleAvatarFile = async (event) => {
    const file = event.target.files && event.target.files[0];
    event.target.value = '';
    if (!file || !userId || !supabase || uploading) return;

    setUploading(true);
    setUploadError('');
    try {
      const blob = await processAvatarFile(file);
      await removeOldAvatars(userId, profile?.avatar_url);
      const path = await uploadAvatar(userId, blob);
      setUploaded(path);
      setAvatar(path);
    } catch (error) {
      setUploadError(UPLOAD_ERRORS[error?.message] || withDevDetail('Chưa tải ảnh lên được. Bạn thử lại nha.', error));
    }
    setUploading(false);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!userId || !supabase || saving) return;
    if (usernameError) {
      setFeedback({ type: 'error', text: usernameError });
      return;
    }

    setSaving(true);
    setFeedback(null);

    const changes = {
      username: normalizeUsername(username) || null,
      full_name: sanitizeText(fullName, NAME_MAX_LENGTH) || null,
      avatar_url: AVATARS.includes(avatar) || isOwnUpload(avatar, userId) ? avatar : null,
      bio: sanitizeMultiline(bio, BIO_MAX_LENGTH) || null,
      education_degree: DEGREES.includes(degree) ? degree : null,
      education_school: sanitizeText(school, SCHOOL_MAX_LENGTH) || null,
    };

    // id comes from the verified session only
    let { data: updated, error } = await supabase
      .from('profiles')
      .update(changes)
      .eq('id', userId)
      .select('id');

    if (!error && (!updated || updated.length === 0)) {
      ({ error } = await supabase.from('profiles').insert({ id: userId, ...changes }));
    }

    if (error) {
      setFeedback({ type: 'error', text: describeSaveError(error) });
    } else {
      setUsername(changes.username || '');
      setFullName(changes.full_name || '');
      setBio(changes.bio || '');
      setDegree(changes.education_degree || '');
      setSchool(changes.education_school || '');
      setSavedUsername(changes.username || '');
      setUploaded(isOwnUpload(changes.avatar_url, userId) ? changes.avatar_url : null);
      removeOldAvatars(userId, changes.avatar_url);
      setFeedback({ type: 'success', text: 'Đã lưu trang cá nhân.' });
      track('profile_saved');
      notifyProfileUpdated();
    }
    setSaving(false);
  };

  const busy = profileLoading || saving;
  const previewName = sanitizeText(fullName, NAME_MAX_LENGTH) || normalizeUsername(username) || session?.user?.email || '';

  return (
    <Layout title="Sửa trang cá nhân" wrapperClassName="ph-no-capture">
      <main className={styles.page}>
        <div className={styles.pageCard}>
          {!ready || !session ? (
            <p className={styles.centered}>Đang tải...</p>
          ) : (
            <>
              <h2 className={styles.title}>Sửa trang cá nhân</h2>

              <div className={profileStyles.previewRow}>
                <Avatar src={avatar} name={previewName} size={56} />
                <div>
                  <div className={profileStyles.previewName}>{previewName}</div>
                  {savedUsername ? (
                    <Link className={profileStyles.previewLink} to={profilePath(savedUsername)}>
                      Xem trang cá nhân công khai →
                    </Link>
                  ) : (
                    <span className={styles.hint}>Chọn username để có trang cá nhân công khai.</span>
                  )}
                </div>
              </div>

              <form className={styles.form} onSubmit={handleSubmit} noValidate>
                <div className={styles.field}>
                  <span className={styles.label}>Ảnh đại diện</span>
                  <div className={profileStyles.avatarGrid} role="radiogroup" aria-label="Ảnh đại diện">
                    {AVATARS.map((path, index) => (
                      <button
                        key={path}
                        type="button"
                        role="radio"
                        aria-checked={avatar === path}
                        aria-label={`Ảnh đại diện ${index + 1}`}
                        className={clsx(profileStyles.avatarOption, avatar === path && profileStyles.avatarOptionActive)}
                        onClick={() => setAvatar(path)}
                      >
                        <Avatar src={path} name={previewName} size={52} />
                      </button>
                    ))}
                    {uploaded && (
                      <button
                        type="button"
                        role="radio"
                        aria-checked={avatar === uploaded}
                        aria-label="Ảnh của bạn"
                        className={clsx(profileStyles.avatarOption, avatar === uploaded && profileStyles.avatarOptionActive)}
                        onClick={() => setAvatar(uploaded)}
                      >
                        <Avatar src={uploaded} name={previewName} size={52} />
                      </button>
                    )}
                    <button
                      type="button"
                      className={profileStyles.avatarOption}
                      onClick={() => fileRef.current && fileRef.current.click()}
                      disabled={uploading}
                      aria-label="Tải ảnh lên"
                      title="Tải ảnh lên"
                    >
                      <span className={profileStyles.avatarUpload} aria-hidden="true">
                        {uploading ? '…' : '+'}
                      </span>
                    </button>
                  </div>
                  <input
                    ref={fileRef}
                    type="file"
                    accept={AVATAR_INPUT_TYPES.join(',')}
                    hidden
                    onChange={handleAvatarFile}
                  />
                  <span className={styles.hint}>
                    Tải ảnh của bạn: JPG, PNG hoặc WebP, tối đa 5 MB, ít nhất {AVATAR_MIN_PX}×{AVATAR_MIN_PX} px. Ảnh sẽ
                    được cắt thành hình vuông.
                  </span>
                  {uploadError && (
                    <span role="alert" className={clsx(styles.message, styles.error)}>
                      {uploadError}
                    </span>
                  )}
                </div>

                <div className={styles.field}>
                  <label className={styles.label} htmlFor="profile-username">
                    Username
                  </label>
                  <div className={profileStyles.urlField}>
                    <span className={profileStyles.urlPrefix}>mathalgo.com/</span>
                    <input
                      id="profile-username"
                      className={clsx(styles.input, profileStyles.urlInput)}
                      type="text"
                      autoComplete="username"
                      autoCapitalize="none"
                      spellCheck={false}
                      maxLength={USERNAME_MAX}
                      value={username}
                      onChange={(e) => setUsername(e.target.value.toLowerCase())}
                      placeholder="your-name"
                      aria-invalid={Boolean(usernameError)}
                    />
                  </div>
                  <span className={styles.hint}>
                    {usernameError || '3-30 kí tự: chữ thường, số, "-" và "_".'}
                  </span>
                </div>

                <div className={styles.field}>
                  <label className={styles.label} htmlFor="profile-full-name">
                    Tên hiển thị
                  </label>
                  <input
                    id="profile-full-name"
                    className={styles.input}
                    type="text"
                    autoComplete="name"
                    maxLength={NAME_MAX_LENGTH}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Tên của bạn"
                  />
                </div>

                <div className={styles.field}>
                  <label className={styles.label} htmlFor="profile-bio">
                    Giới thiệu
                  </label>
                  <textarea
                    id="profile-bio"
                    className={clsx(styles.input, profileStyles.bioInput)}
                    rows={5}
                    maxLength={BIO_MAX_LENGTH}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                  />
                </div>

                <div className={styles.field}>
                  <span className={styles.label}>Học vấn</span>
                  <select
                    id="profile-degree"
                    aria-label="Bằng cấp"
                    className={styles.input}
                    value={degree}
                    onChange={(e) => setDegree(e.target.value)}
                  >
                    <option value="">Chọn bằng cấp</option>
                    {DEGREES.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                  <input
                    id="profile-school"
                    aria-label="Trường"
                    className={styles.input}
                    type="text"
                    maxLength={SCHOOL_MAX_LENGTH}
                    value={school}
                    onChange={(e) => setSchool(e.target.value)}
                    placeholder="Trường"
                  />
                </div>

                <p className={styles.hint}>
                  Email: <strong>{session.user.email}</strong> (không bao giờ hiện trên trang cá nhân công khai)
                </p>

                <div aria-live="polite">
                  {feedback && (
                    <div
                      role={feedback.type === 'error' ? 'alert' : 'status'}
                      className={clsx(styles.message, feedback.type === 'error' ? styles.error : styles.success)}
                    >
                      {feedback.text}
                    </div>
                  )}
                </div>

                <button type="submit" className={clsx('button button--primary', styles.submit)} disabled={busy}>
                  {saving ? 'Đang lưu' : 'Lưu thay đổi'}
                </button>
              </form>
            </>
          )}
        </div>
      </main>
    </Layout>
  );
}
