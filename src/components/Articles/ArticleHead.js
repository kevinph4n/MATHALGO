import React, { useMemo } from 'react';
import Head from '@docusaurus/Head';
import { buildArticleMeta } from '../../lib/articleMeta';

// <head> của trang bài: canonical đúng từng bài, og (share Facebook / Zalo), JSON-LD (Google)
// trang tĩnh: nằm sẵn trong HTML lúc build; trang tải bằng JS: cập nhật sau khi tải xong
// <title> và description do <Layout> trong ArticleReaderPage đặt
export default function ArticleHead({ article, info, version = '' }) {
  const meta = useMemo(() => buildArticleMeta({ article, info, version }), [article, info, version]);
  return (
    <Head>
      <link rel="canonical" href={meta.url} />
      <meta property="og:url" content={meta.url} />
      <meta property="og:type" content="article" />
      <script type="application/ld+json">{meta.jsonLd}</script>
    </Head>
  );
}
