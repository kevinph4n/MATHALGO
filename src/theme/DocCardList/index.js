import React from 'react';
import clsx from 'clsx';
import { useCurrentSidebarSiblings, filterDocCardListItems } from '@docusaurus/plugin-content-docs/client';
import DocCard from '@theme/DocCard';
import styles from '@site/src/components/Documents/styles.module.css';

// danh sách bài trong 1 thư mục: đánh số, kẻ ngang giữa các dòng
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
    <ul className={clsx(styles.lessonList, className)}>
      {filteredItems.map((item, index) => (
        <li key={index}>
          <DocCard item={item} index={index} />
        </li>
      ))}
    </ul>
  );
}
