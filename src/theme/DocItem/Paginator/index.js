import React from 'react';
import { useDoc, useSidebarBreadcrumbs } from '@docusaurus/plugin-content-docs/client';
import DocPaginator from '@theme/DocPaginator';

// trang có link trùng permalink thì bỏ qua, vd bài index của 1 thư mục
function findParent(crumbs, permalink) {
  for (let i = crumbs.length - 1; i >= 0; i--) {
    const href = crumbs[i].href;
    if (href && href !== permalink) return crumbs[i];
  }
  return null;
}

// chỉ giữ bài trước và bài sau nằm trong cùng khóa học, kg nhảy sang khóa khác
function inCourse(link, root) {
  if (!link) return null;
  if (!root) return link;
  return link.permalink === root || link.permalink.startsWith(`${root}/`) ? link : null;
}

export default function DocItemPaginator() {
  const { metadata } = useDoc();
  const crumbs = useSidebarBreadcrumbs() ?? [];
  if (metadata.id === 'index') return null;

  const parent = findParent(crumbs, metadata.permalink);
  const root = crumbs[0]?.href;
  const skip = (link) => (link && parent && link.permalink === parent.href ? null : link);

  return (
    <DocPaginator
      previous={skip(inCourse(metadata.previous, root))}
      next={skip(inCourse(metadata.next, root))}
      parent={parent ? { title: parent.label, permalink: parent.href } : null}
    />
  );
}
