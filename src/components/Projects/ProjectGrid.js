import React, { useEffect, useState } from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import { supabase } from '../../supabaseClient';
import { formatDay } from '../../lib/articleFormat';
import { withDevDetail } from '../../lib/devError';
import { profilePath } from '../../lib/username';
import styles from './styles.module.css';

// level colors (last word after "-")
const LEVEL_TONES = {
  beginner: 'levelBeginner',
  intermediate: 'levelIntermediate',
  advanced: 'levelAdvanced',
};

// tag types (projects.tag_type)
const TAG_TONES = {
  personal: 'tagPersonal',
  award: 'tagAward',
  team: 'tagTeam',
  research: 'tagResearch',
  course: 'tagCourse',
};

function LevelBadge({ level }) {
  if (typeof level !== 'string' || !level.trim()) return null;
  const text = level.trim();
  const tone = LEVEL_TONES[text.split('-').pop().trim().toLowerCase()];
  return (
    <span className={clsx(styles.level, tone && styles[tone])} title={text}>
      {text}
    </span>
  );
}

function TagBadge({ type, label }) {
  if (typeof label !== 'string' || !label.trim()) return null;
  const text = label.trim();
  const tone = TAG_TONES[type];
  return (
    <span className={clsx(styles.tag, tone && styles[tone])} title={text}>
      {text}
    </span>
  );
}

function ProjectImage({ src, title, level, tagType, tagLabel }) {
  const resolved = useBaseUrl(src || '/');
  const [failed, setFailed] = useState(false);
  const showImage = Boolean(src) && !failed;

  return (
    <div className={styles.imageBox}>
      <div className={styles.badges}>
        <LevelBadge level={level} />
        <TagBadge type={tagType} label={tagLabel} />
      </div>
      {showImage ? (
        <img className={styles.image} src={resolved} alt={title} loading="lazy" onError={() => setFailed(true)} />
      ) : (
        <div className={styles.placeholder} aria-hidden="true">
          <span>{String(title || '').split(/\s+[-–:]\s+/)[0]}</span>
        </div>
      )}
    </div>
  );
}

// members with a public profile become links, otherwise the plain name is shown
function People({ members, role, fallback }) {
  const linked = members.filter((m) => m.role === role && m.username);
  if (linked.length === 0) return fallback ? <>{fallback}</> : null;
  return linked.map((m, i) => (
    <React.Fragment key={m.username}>
      {i > 0 && ', '}
      <Link to={profilePath(m.username)} title={m.name || m.username}>
        @{m.username}
      </Link>
    </React.Fragment>
  ));
}

function ProjectCard({ project }) {
  const members = Array.isArray(project.members) ? project.members : [];
  const techStack = Array.isArray(project.tech_stack) ? project.tech_stack : [];
  const hasOwner = project.owner_name || members.some((m) => m.role === 'owner');
  const hasCoOwner = project.co_owner_name || members.some((m) => m.role === 'co-owner');
  const hasMembers = members.some((m) => m.role === 'member');

  return (
    <article className={styles.card}>
      <ProjectImage
        src={project.image}
        title={project.title}
        level={project.level}
        tagType={project.tag_type}
        tagLabel={project.tag_label}
      />

      <h3 className={styles.title}>{project.title}</h3>
      {project.description && <p className={styles.description}>{project.description}</p>}

      {techStack.length > 0 && (
        <p className={styles.tech}>
          <span className={styles.techLabel}>Công nghệ:</span> <em>{techStack.join(', ')}</em>
        </p>
      )}

      <div className={styles.meta}>
        {(hasOwner || hasCoOwner || hasMembers) && (
          <div className={styles.people}>
            {hasOwner && (
              <>
                <strong>Chủ dự án:</strong> <People members={members} role="owner" fallback={project.owner_name} />
              </>
            )}
            {hasCoOwner && (
              <>
                {hasOwner && ' | '}
                <strong>Đồng chủ dự án:</strong> <People members={members} role="co-owner" fallback={project.co_owner_name} />
              </>
            )}
            {hasMembers && (
              <>
                {(hasOwner || hasCoOwner) && ' | '}
                <strong>Thành viên:</strong> <People members={members} role="member" />
              </>
            )}
          </div>
        )}
        {(project.finished_on || project.duration) && (
          <div className={styles.when}>
            {project.finished_on && <span className={clsx('badge', styles.dateBadge)}>{formatDay(project.finished_on)}</span>}
            {project.duration && <span className={styles.duration}>hoàn thành trong {project.duration}</span>}
          </div>
        )}
        {project.github_url && /^https:\/\//.test(project.github_url) && (
          <a className={styles.github} href={project.github_url} target="_blank" rel="noopener noreferrer">
            GitHub
          </a>
        )}
      </div>
    </article>
  );
}

// projects come from supabase (get_projects); user ids never reach the browser
export default function ProjectGrid() {
  const [state, setState] = useState({ status: 'loading', projects: [], errorText: '' });

  useEffect(() => {
    if (!supabase) {
      setState({ status: 'unconfigured', projects: [], errorText: '' });
      return undefined;
    }
    let active = true;

    (async () => {
      const { data, error } = await supabase.rpc('get_projects');
      if (!active) return;
      if (error) {
        setState({ status: 'error', projects: [], errorText: withDevDetail('Không tải được danh sách dự án. Bạn thử lại sau nha.', error) });
      } else {
        setState({ status: 'ready', projects: Array.isArray(data) ? data : [], errorText: '' });
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  if (state.status === 'loading') return <p className={styles.status}>Đang tải dự án...</p>;
  if (state.status === 'unconfigured') {
    return <p className={styles.status}>Trang web chưa được cấu hình (thiếu biến môi trường Supabase).</p>;
  }
  if (state.status === 'error') return <p role="alert" className={styles.status}>{state.errorText}</p>;
  if (state.projects.length === 0) return <p className={styles.status}>Chưa có dự án nào.</p>;

  return (
    <div className={styles.grid}>
      {state.projects.map((project) => (
        <ProjectCard key={project.id} project={project} />
      ))}
    </div>
  );
}
