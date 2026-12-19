import React, { useEffect, useMemo, useRef, useState } from 'react';
import Layout from '@theme/Layout';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import { useLocation } from '@docusaurus/router';
import { supabase } from '../../supabaseClient';
import { withDevDetail } from '../../lib/devError';
import { linkLabel, parsePersonId, plainText, profilePath, safeEmail, safeHttpsUrl, sectionAnchor } from '../../lib/people';
import Markdown from '../../components/Markdown';
import PersonPhoto from '../../components/People/PersonPhoto';
import styles from '../../components/People/profile.module.css';

const CONTACT_ID = 'section-contact';

// highlight the section at the top of the screen
// clicked item stays active until the user scrolls by hand (short last sections can't reach the top)
function useActiveSection(ids) {
  const [active, setActive] = useState('');
  const lockRef = useRef('');
  const key = ids.join('|');

  useEffect(() => {
    if (ids.length === 0) return undefined;
    let frame = 0;

    const update = () => {
      frame = 0;
      if (lockRef.current) {
        setActive(lockRef.current);
        return;
      }
      const navbar = document.querySelector('.navbar');
      const offset = (navbar ? navbar.offsetHeight : 60) + 120;
      let current = ids[0];
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top - offset <= 0) current = id;
      }
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
        current = ids[ids.length - 1];
      }
      setActive(current);
    };

    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    const unlock = () => {
      lockRef.current = '';
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    window.addEventListener('wheel', unlock, { passive: true });
    window.addEventListener('touchstart', unlock, { passive: true });
    window.addEventListener('keydown', unlock);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      window.removeEventListener('wheel', unlock);
      window.removeEventListener('touchstart', unlock);
      window.removeEventListener('keydown', unlock);
      if (frame) window.cancelAnimationFrame(frame);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const select = (id) => {
    lockRef.current = id;
    setActive(id);
  };

  return [active, select];
}

function Contact({ person }) {
  const email = safeEmail(person.email);
  const external = safeHttpsUrl(person.link);
  const profile = profilePath(person.profile_username);

  return (
    <ul className={styles.contact}>
      {email && (
        <li>
          <span className={styles.contactLabel}>Email</span>
          <a href={`mailto:${email}`}>{email}</a>
        </li>
      )}
      {external && (
        <li>
          <span className={styles.contactLabel}>{linkLabel(external)}</span>
          <a href={external} target="_blank" rel="noopener noreferrer">
            {external.replace(/^https:\/\/(www\.)?/, '')}
          </a>
        </li>
      )}
      {profile && (
        <li>
          <span className={styles.contactLabel}>MathAlgo</span>
          <Link to={profile}>mathalgo.com{profile}</Link>
        </li>
      )}
    </ul>
  );
}

// personal page: /people/member?id=<id>
export default function PeopleMember() {
  const location = useLocation();
  const personId = parsePersonId(location.search);
  // status: 'loading' | 'ready' | 'notfound' | 'error' | 'unconfigured'
  const [state, setState] = useState({ status: 'loading', person: null, team: null, sections: [], errorText: '' });

  useEffect(() => {
    if (!supabase) {
      setState({ status: 'unconfigured', person: null, team: null, sections: [], errorText: '' });
      return undefined;
    }
    if (personId === null) {
      setState({ status: 'notfound', person: null, team: null, sections: [], errorText: '' });
      return undefined;
    }
    let active = true;
    setState({ status: 'loading', person: null, team: null, sections: [], errorText: '' });

    (async () => {
      const [personRes, sectionsRes] = await Promise.all([
        supabase
          .from('people')
          .select('id, team_slug, english_name, vietnamese_name, role, description, photo, profile_username, link, email')
          .eq('id', personId)
          .maybeSingle(),
        supabase
          .from('people_sections')
          .select('id, title, content, sort_order')
          .eq('person_id', personId)
          .order('sort_order')
          .order('id'),
      ]);

      let teamRes = { data: null, error: null };
      if (!personRes.error && personRes.data && personRes.data.team_slug) {
        teamRes = await supabase.from('people_teams').select('slug, name').eq('slug', personRes.data.team_slug).maybeSingle();
      }
      if (!active) return;

      const error = personRes.error || sectionsRes.error || teamRes.error;
      if (error) {
        setState({
          status: 'error',
          person: null,
          team: null,
          sections: [],
          errorText: withDevDetail('Could not load this profile. Please try again later.', error),
        });
      } else if (!personRes.data) {
        setState({ status: 'notfound', person: null, team: null, sections: [], errorText: '' });
      } else {
        setState({ status: 'ready', person: personRes.data, team: teamRes.data, sections: sectionsRes.data || [], errorText: '' });
      }
    })();

    return () => {
      active = false;
    };
  }, [personId]);

  const { status, person, team, sections } = state;

  const hasContact = Boolean(
    person && (safeEmail(person.email) || safeHttpsUrl(person.link) || profilePath(person.profile_username)),
  );

  const navItems = useMemo(() => {
    const items = sections.map((section, i) => ({ id: sectionAnchor(section.title, i), label: section.title }));
    if (hasContact) items.push({ id: CONTACT_ID, label: 'Contact' });
    return items;
  }, [sections, hasContact]);

  const [activeId, selectSection] = useActiveSection(status === 'ready' ? navItems.map((item) => item.id) : []);

  const group = team?.name || '';
  const vietnamese = String(person?.vietnamese_name ?? '').trim();

  return (
    <Layout title={person ? person.english_name : 'People'} description={plainText(person?.description).slice(0, 160) || 'A member of MathAlgo'}>
      <main className={styles.page}>
        <Link className={styles.back} to="/people">
          ← People
        </Link>

        {status === 'loading' && <div className={styles.notice}>Loading profile...</div>}

        {status === 'unconfigured' && (
          <div className={clsx(styles.notice, styles.noticeError)}>
            The site is not configured (missing Supabase environment variables).
          </div>
        )}

        {status === 'error' && (
          <div role="alert" className={clsx(styles.notice, styles.noticeError)}>
            {state.errorText}
          </div>
        )}

        {status === 'notfound' && <div className={styles.notice}>This person could not be found.</div>}

        {status === 'ready' && (
          <div className={styles.layout}>
            <aside className={styles.side}>
              <div className={styles.sideCard}>
                <PersonPhoto photo={person.photo} name={person.english_name} size="profile" />
                <h1 className={styles.name}>{person.english_name}</h1>
                {vietnamese && <p className={styles.vietnamese}>({vietnamese})</p>}
                {person.role && <p className={styles.role}>{person.role}</p>}
                {group && <p className={styles.group}>{group}</p>}

                {navItems.length > 0 && (
                  <nav className={styles.nav} aria-label="Profile sections">
                    {navItems.map((item) => (
                      <a
                        key={item.id}
                        href={`#${item.id}`}
                        className={clsx(styles.navLink, activeId === item.id && styles.navActive)}
                        aria-current={activeId === item.id ? 'location' : undefined}
                        onClick={() => selectSection(item.id)}
                      >
                        {item.label}
                      </a>
                    ))}
                  </nav>
                )}
              </div>
            </aside>

            <div className={styles.content}>
              {person.description && <Markdown text={person.description} className={clsx(styles.body, styles.lead)} />}

              {sections.map((section, i) => (
                <section key={section.id} id={sectionAnchor(section.title, i)} className={styles.section}>
                  <h2 className={styles.sectionTitle}>{section.title}</h2>
                  <Markdown text={section.content} className={styles.body} />
                </section>
              ))}

              {hasContact && (
                <section id={CONTACT_ID} className={styles.section}>
                  <h2 className={styles.sectionTitle}>Contact</h2>
                  <Contact person={person} />
                </section>
              )}

              {sections.length === 0 && !hasContact && !person.description && (
                <p className={styles.empty}>Profile coming soon.</p>
              )}
            </div>
          </div>
        )}
      </main>
    </Layout>
  );
}
