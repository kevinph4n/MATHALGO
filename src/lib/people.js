import { supabase } from '../supabaseClient';

export const PEOPLE_BUCKET = 'people';

// same rules as people.sql
const HTTPS_RE = /^https:\/\/[^\s<>"]+$/;
const PHOTO_PATH_RE = /^[a-z0-9_-]+(\/[a-z0-9_-]+)*\.(png|jpe?g|webp)$/i;
const USERNAME_RE = /^[a-z0-9][a-z0-9_-]{1,28}[a-z0-9]$/;

// photo: https link or file name in bucket "people"
export function personPhotoUrl(photo) {
  const value = String(photo ?? '').trim();
  if (!value) return null;
  if (HTTPS_RE.test(value)) return value;
  if (!supabase || !PHOTO_PATH_RE.test(value)) return null;
  return supabase.storage.from(PEOPLE_BUCKET).getPublicUrl(value).data.publicUrl || null;
}

export function safeHttpsUrl(link) {
  const value = String(link ?? '').trim();
  return HTTPS_RE.test(value) ? value : null;
}

export function profilePath(username) {
  const value = String(username ?? '').trim();
  return USERNAME_RE.test(value) ? `/${value}` : null;
}

// external link label from its host
export function linkLabel(url) {
  try {
    const host = new URL(url).hostname.replace(/^www\./, '');
    if (host === 'linkedin.com' || host.endsWith('.linkedin.com')) return 'LinkedIn';
    if (host === 'github.com') return 'GitHub';
    if (host === 'facebook.com' || host.endsWith('.facebook.com')) return 'Facebook';
    return 'Website';
  } catch {
    return 'Website';
  }
}

function byOrder(a, b) {
  return (a.sort_order ?? 0) - (b.sort_order ?? 0) || String(a.english_name).localeCompare(String(b.english_name));
}

// rows -> teams theo sort_order, mỗi team kèm thành viên (team chưa có ai vẫn giữ, PeopleGroup tự ẩn)
// kg còn tách Founding Team riêng: ai thuộc founding team thì ghi trong role / description của người đó
export function groupPeople(teams, people) {
  const rows = Array.isArray(people) ? people : [];
  return (Array.isArray(teams) ? teams : [])
    .slice()
    .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0) || String(a.name).localeCompare(String(b.name)))
    .map((team) => ({
      ...team,
      members: rows.filter((p) => p.team_slug === team.slug).sort(byOrder),
    }));
}

// markdown -> plain text (page meta description)
export function plainText(markdown) {
  return String(markdown ?? '')
    .replace(/\[([^\]\n]+)\]\(https:\/\/[^\s)]+\)/g, '$1')
    .replace(/\\([\\*`[\]_])/g, '$1')
    .replace(/[*`]/g, '')
    .replace(/^\s*[-*]\s+/gm, '')
    .replace(/\s+/g, ' ')
    .trim();
}

// section anchor for a team
export function teamAnchor(slug) {
  return `team-${slug}`;
}

// personal page url
export function memberPath(id) {
  return `/people/member?id=${encodeURIComponent(id)}`;
}

// "?id=12" -> 12 (null when invalid)
export function parsePersonId(search) {
  const raw = new URLSearchParams(search || '').get('id');
  if (!raw || !/^[1-9][0-9]{0,15}$/.test(raw)) return null;
  const id = Number(raw);
  return Number.isSafeInteger(id) ? id : null;
}

export function safeEmail(email) {
  const value = String(email ?? '').trim();
  return /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(value) ? value : null;
}

// (1, "Research Interests") -> "section-2-research-interests" (unique even with same titles)
export function sectionAnchor(title, index) {
  const slug = String(title ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/gi, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug ? `section-${index + 1}-${slug}` : `section-${index + 1}`;
}
