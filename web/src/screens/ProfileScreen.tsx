import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { useI18n } from '@/i18n';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { useApi } from '@/lib/data';
import type { Post, Profile } from '@/lib/models';
import { ScreenHeader } from '@/components/shell/AppShell';
import { PostCard, PostSkeleton, sharePath } from '@/components/feed/PostCard';
import { Avatar, Button, EmptyState, ErrorNote, IconButton, SegmentedTabs, Skeleton } from '@/components/ui/primitives';
import { Icon } from '@/components/ui/Icon';

/** Own profile (/profile) and other users (/user/:userId). */
export function ProfileScreen() {
  const { userId } = useParams();
  const { user } = useAuth();
  const uid = userId ?? user?.id;
  const own = !userId || userId === user?.id;
  const { t } = useI18n();
  const navigate = useNavigate();
  const profile = useApi<Profile | null>(uid ? `/users/${uid}` : null, null);
  const posts = useApi<Post[]>(uid ? `/users/${uid}/posts` : null, []);
  const [tab, setTab] = useState<'posts' | 'grid'>('posts');
  const p = profile.data;
  const photos = posts.data.filter((x) => x.photoUrl);

  const toggleFollow = async () => {
    if (!p) return;
    profile.setData((x) => x && { ...x, isFollowing: !x.isFollowing, followers: x.followers + (x.isFollowing ? -1 : 1) });
    await api(`/users/${p.id}/follow`, { method: 'POST' }).catch(() => profile.reload());
  };

  const message = async () => {
    if (!p) return;
    const { id } = await api<{ id: string }>('/dms', { method: 'POST', json: { userId: p.id } });
    navigate(`/inbox/${id}`);
  };

  return (
    <>
      <ScreenHeader
        back={!own}
        title={own ? t('navigation.profile') : p ? `@${p.handle}` : ''}
        right={own && <IconButton icon="settings" label={t('navigation.settings')} onClick={() => navigate('/settings')} />}
      />
      <ErrorNote error={profile.error} onRetry={profile.reload} />

      <section className="px-4 pb-4 pt-2">
        <div className="flex items-center gap-4">
          {!p ? <Skeleton className="h-[84px] w-[84px] rounded-full" /> : <Avatar src={p.avatarUrl} name={p.name} size={84} />}
          <div className="grid flex-1 grid-cols-3 text-center">
            <Stat value={p?.posts ?? 0} label={t('profile.claims')} />
            <Stat value={p?.followers ?? 0} label={t('profile.followers')} />
            <Stat value={p?.following ?? 0} label={t('profile.following')} />
          </div>
        </div>
        <h2 className="mt-3 text-[19px] font-medium tracking-[-0.3px]">{p?.name}</h2>
        {p && <p className="text-caption text-muted-foreground">@{p.handle}</p>}
        <p className="mt-2 whitespace-pre-line text-body text-foreground/90">{p?.bio || (own ? t('profile.noBioYet') : '')}</p>
        {p && p.streak > 0 && (
          <p className="mt-2 inline-flex items-center gap-1 text-caption font-medium text-flame">
            <Icon name="fireBold" size={16} /> {p.streak} {t('feed.daysStreak')}
          </p>
        )}

        <div className="mt-4 flex gap-2">
          {own ? (
            <>
              <Button variant="secondary" size="sm" className="flex-1" leading={<Icon name="pen" size={16} />} onClick={() => navigate('/settings')}>
                {t('common.edit')}
              </Button>
              <Button variant="secondary" size="sm" className="flex-1" leading={<Icon name="forward-right" size={16} />} onClick={() => sharePath(`/user/${uid}`, p?.name)}>
                {t('common.share')}
              </Button>
            </>
          ) : (
            <>
              <Button size="sm" variant={p?.isFollowing ? 'secondary' : 'primary'} className="flex-1" disabled={!p} onClick={toggleFollow}>
                {p?.isFollowing ? 'Following' : 'Follow'}
              </Button>
              <Button variant="secondary" size="sm" className="flex-1" disabled={!p} onClick={message}>
                {t('navigation.chat')}
              </Button>
              <IconButton icon="forward-right" label={t('common.share')} className="bg-secondary" onClick={() => sharePath(`/user/${uid}`, p?.name)} />
            </>
          )}
        </div>
      </section>

      <div className="sticky top-14 z-10 flex justify-center border-b border-border bg-background/85 py-2 backdrop-blur-xl">
        <SegmentedTabs
          tabs={[
            { key: 'posts', label: 'Posts' },
            { key: 'grid', label: 'Photos' },
          ]}
          value={tab}
          onChange={setTab}
        />
      </div>

      <ErrorNote error={posts.error} onRetry={posts.reload} />
      {posts.loading && posts.data.length === 0 ? (
        <PostSkeleton />
      ) : posts.data.length === 0 ? (
        <EmptyState image="/assets/icons/streak-done.webp" title={t('feed.noPostsYet')} />
      ) : tab === 'posts' ? (
        posts.data.map((x) => <PostCard key={x.id} post={x} compact />)
      ) : (
        <div className="grid grid-cols-3 gap-0.5">
          {photos.map((x) => (
            <Link key={x.id} to={`/post/${x.id}`} className="aspect-square overflow-hidden bg-muted">
              <img src={x.photoUrl!} alt="" loading="lazy" className="h-full w-full object-cover transition hover:scale-105" />
            </Link>
          ))}
        </div>
      )}
    </>
  );
}

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <div className="py-1">
      <span className="block text-[17px] font-medium">{value}</span>
      <span className="block text-caption text-muted-foreground">{label}</span>
    </div>
  );
}
