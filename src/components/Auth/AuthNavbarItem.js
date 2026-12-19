import React, { useCallback, useState } from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import { supabase } from '../../supabaseClient';
import { sanitizeText } from '../../lib/authValidation';
import { profilePath } from '../../lib/username';
import Avatar from '../Profile/Avatar';
import useMyProfile from '../Profile/useMyProfile';
import AuthModal from './AuthModal';
import useAuthSession from './useAuthSession';
import styles from './styles.module.css';

// navbar auth item ("custom-authButton", see src/theme/NavbarItem/ComponentTypes.js)
export default function AuthNavbarItem({ mobile = false, onClick }) {
  const { session, ready } = useAuthSession();
  const { profile } = useMyProfile(session?.user?.id);
  const [modalMode, setModalMode] = useState(null);

  // mobile sidebar stays open: closing it would unmount the modal
  const openModal = (mode) => setModalMode(mode);
  const closeModal = useCallback(() => setModalMode(null), []);

  const handleSignOut = async () => {
    if (onClick) onClick();
    if (supabase) await supabase.auth.signOut({ scope: 'local' });
  };

  let content;
  if (!ready) {
    content = <span className={styles.navAuthPlaceholder} aria-hidden="true" />;
  } else if (session) {
    const meta = session.user?.user_metadata || {};
    const displayName =
      sanitizeText(profile?.full_name || meta.full_name || '', 40) ||
      profile?.username ||
      session.user?.email ||
      'Tài khoản';
    const target = profile?.username ? profilePath(profile.username) : '/profile';
    content = (
      <>
        <Link to={target} className={styles.userLink} title="Trang cá nhân" onClick={onClick}>
          <Avatar src={profile?.avatar_url} name={displayName} size={26} />
          <span className={styles.userName}>{displayName}</span>
        </Link>
        <button
          type="button"
          className={styles.navButton}
          onClick={handleSignOut}
        >
          Đăng xuất
        </button>
      </>
    );
  } else {
    content = (
      <>
        <button
          type="button"
          className={styles.navButton}
          onClick={() => openModal('signin')}
        >
          Đăng nhập
        </button>
        <button
          type="button"
          className={clsx(styles.navButton, styles.navButtonPrimary)}
          onClick={() => openModal('signup')}
        >
          Đăng ký
        </button>
      </>
    );
  }

  const wrapper = (
    <div className={clsx(mobile ? styles.navAuthMobile : styles.navAuth)}>{content}</div>
  );

  return (
    <>
      {mobile ? <li className="menu__list-item">{wrapper}</li> : wrapper}
      <AuthModal open={modalMode !== null} mode={modalMode || 'signin'} onClose={closeModal} />
    </>
  );
}
