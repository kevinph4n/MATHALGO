import { supabase } from '../supabaseClient';

// author_username + author_avatar + collaborators via rpc (articles / competitions), fallback: unchanged list
export async function attachAuthorUsernames(articles, rpc = 'get_article_authors') {
  const list = Array.isArray(articles) ? articles : [];
  if (!supabase || list.length === 0) return list;

  const { data, error } = await supabase.rpc(rpc, {
    p_ids: list.map((article) => article.id),
  });
  if (error || !Array.isArray(data)) return list;

  const byId = new Map(data.map((row) => [String(row.id), row]));
  return list.map((article) => {
    const row = byId.get(String(article.id));
    if (!row) return article;
    return {
      ...article,
      author_username: row.username || undefined,
      author_avatar: row.avatar_url || undefined,
      collaborators: Array.isArray(row.collaborators) ? row.collaborators : [],
    };
  });
}
