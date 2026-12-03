import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useI18n } from '@/i18n';
import { api } from '@/lib/api';
import { useApi } from '@/lib/data';
import type { Post } from '@/lib/models';
import { ScreenHeader } from '@/components/shell/AppShell';
import { PostCard, PostSkeleton } from '@/components/feed/PostCard';
import { Button, EmptyState, ErrorNote, SegmentedTabs } from '@/components/ui/primitives';

type Tab = 'for_you' | 'following';
const PAGE = 20;

/** FeedTab: "For You" / "Following" with cursor pagination. */
export function FeedScreen() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>('for_you');
  const feed = useApi<Post[]>(`/feed?tab=${tab}&limit=${PAGE}`, []);
  const [more, setMore] = useState<{ tab: Tab; posts: Post[]; done: boolean }>({ tab, posts: [], done: false });
  const [loadingMore, setLoadingMore] = useState(false);
  const extra = more.tab === tab ? more : { tab, posts: [], done: false };
  const posts = [...feed.data, ...extra.posts];

  const loadMore = async () => {
    const last = posts[posts.length - 1];
    if (!last) return;
    setLoadingMore(true);
    try {
      const next = await api<Post[]>(`/feed?tab=${tab}&limit=${PAGE}&before=${last.createdAtMs}`);
      setMore({ tab, posts: [...extra.posts, ...next], done: next.length < PAGE });
    } finally {
      setLoadingMore(false);
    }
  };

  return (
    <>
      <ScreenHeader title={t('feed.feedTitle')}>
        <div className="px-4 pb-3">
          <SegmentedTabs
            tabs={[
              { key: 'for_you', label: 'For You' },
              { key: 'following', label: 'Following' },
            ]}
            value={tab}
            onChange={setTab}
          />
        </div>
      </ScreenHeader>

      <ErrorNote error={feed.error} onRetry={feed.reload} />

      {feed.loading && posts.length === 0 ? (
        Array.from({ length: 3 }).map((_, i) => <PostSkeleton key={i} />)
      ) : posts.length === 0 ? (
        tab === 'following' ? (
          <EmptyState image="/assets/icons/interest-social.webp" title="No Posts From Friends Yet" action={<Button onClick={() => navigate('/discover')}>Discover</Button>} />
        ) : (
          <EmptyState image="/assets/icons/launch.webp" title={t('feed.noPostsYet')} />
        )
      ) : (
        <>
          {posts.map((p) => (
            <PostCard key={p.id} post={p} compact />
          ))}
          {feed.data.length >= PAGE && !extra.done && (
            <div className="flex justify-center py-6">
              <Button variant="secondary" disabled={loadingMore} onClick={loadMore}>
                {loadingMore ? t('common.loading') : t('inbox.viewMore')}
              </Button>
            </div>
          )}
        </>
      )}
    </>
  );
}
