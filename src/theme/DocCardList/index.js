import React from 'react';
import clsx from 'clsx';
import { useCurrentSidebarSiblings, filterDocCardListItems } from '@docusaurus/plugin-content-docs/client';
import DocCard from '@theme/DocCard';
import articleStyles from '@site/src/components/Articles/styles.module.css';

// danh sách bài trong 1 thư mục: khung + từng dòng giống danh sách Bài viết
function DocCardListForCurrentSidebarCategory({ className }) {
  const items = useCurrentSidebarSiblings();
  return <DocCardList items={items} className={className} />;
}

export default function DocCardList(props) {
  const { items, className } = props;
  if (!items) {
    return <DocCardListForCurrentSidebarCategory {...props} />;
  }
  const filteredItems = filterDocCardListItems(items);
  return (
    <ul className={clsx(articleStyles.list, className)}>
      {filteredItems.map((item, index) => (
        <li key={index} className={articleStyles.item}>
          <DocCard item={item} index={index} />
        </li>
      ))}
    </ul>
  );
}
