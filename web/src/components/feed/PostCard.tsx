import { useState } from 'react';
import { Link } from 'react-router';
import { useI18n } from '@/i18n';
import { api } from '@/lib/api';
import { cn, timeAgo } from '@/lib/format';
import type { Post } from '@/lib/models';
import { Avatar } from '../ui/primitives';
import { Icon } from '../ui/Icon';

export function sharePath(path: string, title = 'Aksa') {
  const url = `${window.location.origin}${path}`;
  if (navigator.share) navigator.share({ url, title }).catch(() => {});
  else navigator.clipboard?.writeText(url);
}

/** Feed post: author row, goal + "Day N", photo proof, caption, like / comment / share. */
export function PostCard({ post, compact }: { post: Post; compact?: boolean }) {
  const { language, t } = useI18n();
  const [liked, setLiked] = useState(post.likedByMe);
  const [likes, setLikes] = useState(post.likeCount);

  const toggleLike = async () => {
    setLiked((v) => !v);
    setLikes((n) => n + (liked ? -1 : 1));
    try {
      const r = await api<{ liked: boolean; likeCount: number }>(`/posts/${post.id}/like`, { method: 'POST' });
      setLiked(r.liked);
      setLikes(r.likeCount);
    } catch {
      setLiked(post.likedByMe);
      setLikes(post.likeCount);
    }
  };

  return (
    <article className="border-b border-border px-4 py-4">
      <div className="flex items-center gap-3">
        <Link to={`/user/${post.authorId}`}>
          <Avatar src={post.authorAvatar} name={post.authorName} size={40} />
        </Link>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <Link to={`/user/${post.authorId}`} className="truncate text-[15px] font-medium hover:underline">
              {post.authorName}
            </Link>
            <span className="shrink-0 text-caption text-muted-foreground">· {timeAgo(post.createdAtMs, language)}</span>
          </div>
          {post.journeyGoal && (
            <Link to={post.goalId ? `/action/${post.goalId}` : '#'} className="block truncate text-caption text-muted-foreground hover:text-foreground">
              {post.journeyGoal}
              {post.journeyDay ? ` · Day ${post.journeyDay}` : ''}
            </Link>
          )}
        </div>
      </div>

      <Link to={`/post/${post.id}`} className="mt-3 block">
        {post.content && <p className={cn('whitespace-pre-line text-body text-foreground/90', compact && 'line-clamp-4')}>{post.content}</p>}
        {post.photoUrl ? (
          <div className="mt-3 overflow-hidden rounded-tile bg-muted">
            <img src={post.photoUrl} alt={post.journeyGoal ?? ''} loading="lazy" className="max-h-[560px] w-full object-cover" />
          </div>
        ) : (
          post.journeyGradient && (
            <div className="relative mt-3 flex h-28 items-end overflow-hidden rounded-tile p-4" style={{ background: post.journeyGradient }}>
              <div className="grain absolute inset-0 opacity-25 mix-blend-overlay" />
              <span className="relative inline-flex items-center gap-1 rounded-full bg-black/25 px-3 py-1 text-caption font-medium text-white backdrop-blur">
                <Icon name="checkBold" size={16} /> {t('feed.completedAction')}
              </span>
            </div>
          )
        )}
      </Link>

      <div className="mt-3 flex items-center gap-5 text-muted-foreground">
        <button onClick={toggleLike} className={cn('inline-flex items-center gap-1.5 text-[15px] transition active:scale-90', liked ? 'text-liked' : 'hover:text-foreground')} aria-pressed={liked} aria-label="Like">
          <Icon name={liked ? 'heartBold' : 'heart'} size={22} />
          {likes > 0 && likes}
        </button>
        <Link to={`/post/${post.id}`} className="inline-flex items-center gap-1.5 text-[15px] hover:text-foreground">
          <Icon name="chatRound" size={22} />
          {post.commentCount > 0 && post.commentCount}
        </Link>
        <button className="ml-auto inline-flex items-center hover:text-foreground" aria-label={t('feed.sharePost')} onClick={() => sharePath(`/post/${post.id}`, post.journeyGoal ?? 'Aksa')}>
          <Icon name="forward-right" size={22} />
        </button>
      </div>
    </article>
  );
}

export function PostSkeleton() {
  return (
    <div className="border-b border-border px-4 py-4">
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 animate-pulse rounded-full bg-muted" />
        <div className="flex-1 space-y-2">
          <div className="h-3 w-1/3 animate-pulse rounded bg-muted" />
          <div className="h-3 w-1/4 animate-pulse rounded bg-muted" />
        </div>
      </div>
      <div className="mt-4 h-56 animate-pulse rounded-tile bg-muted" />
    </div>
  );
}
