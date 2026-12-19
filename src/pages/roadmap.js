import React, { useEffect, useRef, useState } from 'react';
import Layout from '@theme/Layout';
import clsx from 'clsx';
import { useHistory, useLocation } from '@docusaurus/router';
import { supabase } from '../supabaseClient';
import { parseTrack } from '../lib/roadmapFormat';
import { withDevDetail } from '../lib/devError';
import RoadmapChart from '../components/Roadmap/RoadmapChart';
import RoadmapItemDetail from '../components/Roadmap/RoadmapItemDetail';
import styles from '../components/Roadmap/styles.module.css';

// ===== chữ trên trang: sửa ở đây =====
// (tên + mô tả của từng roadmap thì sửa trên Supabase, bảng roadmaps)
const PAGE_TITLE = 'Roadmap';
const DISCLAIMER = 'Đây là phần ý kiến chủ quan của tụi mình, CHỈ MANG TÍNH CHẤT THAM KHẢO.';

// /roadmap -> empty page + select, /roadmap?track=data-science -> that roadmap
export default function Roadmap() {
  const location = useLocation();
  const history = useHistory();
  const track = parseTrack(location.search);

  // status: 'loading' | 'ready' | 'error' | 'unconfigured'
  const [list, setList] = useState({ status: 'loading', roadmaps: [], errorText: '' });
  // slug -> { status: 'loading' | 'ready' | 'error', items, errorText }
  const [itemsBySlug, setItemsBySlug] = useState({});
  const [selectedId, setSelectedId] = useState(null);
  const requestedRef = useRef(new Set());

  // 1) roadmap list (options of the select)
  useEffect(() => {
    if (!supabase) {
      setList({ status: 'unconfigured', roadmaps: [], errorText: '' });
      return undefined;
    }

    let active = true;

    (async () => {
      const { data, error } = await supabase
        .from('roadmaps')
        .select('id, slug, title, description')
        .order('sort_order', { ascending: true })
        .order('id', { ascending: true });

      if (!active) return;
      if (error) {
        setList({
          status: 'error',
          roadmaps: [],
          errorText: withDevDetail('Không tải được roadmap. Bạn thử lại sau nha.', error),
        });
      } else {
        setList({ status: 'ready', roadmaps: data || [], errorText: '' });
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  const current = list.roadmaps.find((roadmap) => roadmap.slug === track) || null;
  const currentId = current ? current.id : null;
  const currentSlug = current ? current.slug : null;

  // 2) items of the chosen roadmap (loaded once per roadmap)
  useEffect(() => {
    if (!supabase || currentId === null || requestedRef.current.has(currentSlug)) return;
    requestedRef.current.add(currentSlug);

    setItemsBySlug((prev) => ({ ...prev, [currentSlug]: { status: 'loading', items: [], errorText: '' } }));

    (async () => {
      const { data, error } = await supabase
        .from('roadmap_items')
        .select('id, priority, title, start_at, end_at, description, sort_order, roadmap_resources(id, title, url, cost, note, sort_order)')
        .eq('roadmap_id', currentId)
        .order('sort_order', { ascending: true })
        .order('id', { ascending: true });

      if (error) requestedRef.current.delete(currentSlug); // allow a retry on the next visit
      setItemsBySlug((prev) => ({
        ...prev,
        [currentSlug]: error
          ? {
              status: 'error',
              items: [],
              errorText: withDevDetail('Không tải được roadmap này. Bạn thử lại sau nha.', error),
            }
          : { status: 'ready', items: data || [], errorText: '' },
      }));
    })();
  }, [currentId, currentSlug]);

  // close the detail panel when switching roadmaps
  useEffect(() => {
    setSelectedId(null);
  }, [track]);

  const choose = (event) => {
    const slug = event.target.value;
    history.replace({ pathname: location.pathname, search: slug ? `?track=${slug}` : '' });
  };

  const loaded = currentSlug ? itemsBySlug[currentSlug] : null;
  const selectedItem =
    loaded && loaded.status === 'ready' ? loaded.items.find((item) => item.id === selectedId) || null : null;

  return (
    <Layout title={current ? `Roadmap ${current.title}` : PAGE_TITLE} description="Lộ trình học từ cơ bản tới chuyên sâu">
      <main className={styles.page}>
        <header className={styles.pageHeader}>
          <h1 className={styles.pageTitle}>{PAGE_TITLE}</h1>
          {DISCLAIMER && <p className={styles.disclaimer}>{DISCLAIMER}</p>}
        </header>

        {list.status === 'loading' && <div className={styles.notice}>Đang tải roadmap...</div>}

        {list.status === 'unconfigured' && (
          <div className={clsx(styles.notice, styles.noticeError)}>
            Trang web chưa được cấu hình (thiếu biến môi trường Supabase).
          </div>
        )}

        {list.status === 'error' && (
          <div role="alert" className={clsx(styles.notice, styles.noticeError)}>
            {list.errorText}
          </div>
        )}

        {list.status === 'ready' && list.roadmaps.length === 0 && (
          <div className={styles.notice}>Chưa có roadmap nào.</div>
        )}

        {list.status === 'ready' && list.roadmaps.length > 0 && (
          <>
            <div className={styles.picker}>
              <label className={styles.pickerLabel} htmlFor="roadmap-select">
                Roadmap:
              </label>
              <select id="roadmap-select" className={styles.select} value={currentSlug || ''} onChange={choose}>
                <option value="">Chọn roadmap...</option>
                {list.roadmaps.map((roadmap) => (
                  <option key={roadmap.id} value={roadmap.slug}>
                    {roadmap.title}
                  </option>
                ))}
              </select>
            </div>

            {track && !current && <div className={styles.notice}>Roadmap này không tồn tại.</div>}

            {current && (
              <>
                {current.description && <p className={styles.roadmapIntro}>{current.description}</p>}

                {(!loaded || loaded.status === 'loading') && (
                  <div className={styles.notice}>Đang tải roadmap...</div>
                )}

                {loaded && loaded.status === 'error' && (
                  <div role="alert" className={clsx(styles.notice, styles.noticeError)}>
                    {loaded.errorText}
                  </div>
                )}

                {loaded && loaded.status === 'ready' && loaded.items.length === 0 && (
                  <div className={styles.notice}>Roadmap này chưa có nội dung.</div>
                )}

                {loaded && loaded.status === 'ready' && loaded.items.length > 0 && (
                  <>
                    <RoadmapChart items={loaded.items} selectedId={selectedId} onSelect={setSelectedId} />
                    <p className={styles.hint}>Nhấp vào từng kỹ năng để xem chi tiết nha các bạn.</p>
                    {selectedItem && <RoadmapItemDetail item={selectedItem} onClose={() => setSelectedId(null)} />}
                  </>
                )}
              </>
            )}
          </>
        )}
      </main>
    </Layout>
  );
}
