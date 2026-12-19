import React from 'react';
import { PageMetadata } from '@docusaurus/theme-common';
import { useCurrentSidebarCategory } from '@docusaurus/plugin-content-docs/client';
import useBaseUrl from '@docusaurus/useBaseUrl';
import DocCardList from '@theme/DocCardList';
import DocBreadcrumbs from '@theme/DocBreadcrumbs';
import DocIntro from '@site/src/components/Documents/DocIntro';
import articleStyles from '@site/src/components/Articles/styles.module.css';

// trang 1 thư mục trong Góc Học Tập (vd /professional-documents/python-tutorials)
// trình bày giống trang Bài viết: tiêu đề + đoạn giới thiệu nhiều dòng (có link) + danh sách bài
// giới thiệu lấy từ _category_.json: customProps.intro (chuỗi hoặc mảng đoạn), kg có thì dùng link.description
export default function DocCategoryGeneratedIndexPage({ categoryGeneratedIndex }) {
  const category = useCurrentSidebarCategory();
  const intro = category?.customProps?.intro ?? categoryGeneratedIndex.description;
  const image = useBaseUrl(categoryGeneratedIndex.image);

  return (
    <>
      <PageMetadata
        title={categoryGeneratedIndex.title}
        description={categoryGeneratedIndex.description}
        keywords={categoryGeneratedIndex.keywords}
        image={image}
      />
      <div className={articleStyles.page}>
        <DocBreadcrumbs />
        <header className={articleStyles.pageHeader}>
          <h1 className={articleStyles.pageTitle}>{categoryGeneratedIndex.title}</h1>
          <DocIntro value={intro} className={articleStyles.pageIntro} />
        </header>
        <DocCardList items={category.items} />
      </div>
    </>
  );
}
