import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { useI18n } from '@/i18n';
import { api } from '@/lib/api';
import { useApi } from '@/lib/data';
import { timeAgo } from '@/lib/format';
import type { Comment, Post } from '@/lib/models';
import { ScreenHeader } from '@/components/shell/AppShell';
import { PostCard, PostSkeleton } from '@/components/feed/PostCard';
import { Avatar, EmptyState, ErrorNote } from '@/components/ui/primitives';
import { Icon } from '@/components/ui/Icon';

/** /post/:postId — post with comments. */
export function PostDetailScreen() {
  const { postId } = useParams();
  const { language, t } = useI18n();
  const page = useApi<{ post: Post; comments: Comment[] } | null>(postId ? `/posts/${postId}` : null, null);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);

  const send = async () => {
    if (!text.trim()) return;
    setBusy(true);
    try {
      await api(`/posts/${postId}/comments`, { method: 'POST', json: { content: text } });
      setText('');
      await page.reload();
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <ScreenHeader back title="Post" />
      <ErrorNote error={page.error} onRetry={page.reload} />
      {page.loading && !page.data ? (
        <PostSkeleton />
      ) : !page.data ? (
        <EmptyState title="Post not found" />
      ) : (
        <>
          <PostCard key={page.data.post.id + page.data.post.commentCount} post={page.data.post} />
          <div className="px-4 py-3">
            {page.data.comments.map((c) => (
              <div key={c.id} className="flex gap-3 py-2">
                <Link to={`/user/${c.authorId}`}>
                  <Avatar src={c.authorAvatar} name={c.authorName} size={32} />
                </Link>
                <div className="min-w-0 flex-1">
                  <p className="text-body">
                    <Link to={`/user/${c.authorId}`} className="font-medium hover:underline">
                      {c.authorName}
                    </Link>{' '}
                    {c.content}
                  </p>
                  <p className="text-caption text-muted-foreground">{timeAgo(c.createdAtMs, language)}</p>
                </div>
              </div>
            ))}
          </div>
          <form
            className="sticky bottom-[calc(60px+env(safe-area-inset-bottom))] flex items-center gap-2 border-t border-border bg-background px-3 py-2 md:bottom-0"
            onSubmit={(e) => {
              e.preventDefault();
              send();
            }}
          >
            <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Add a comment…" className="h-11 min-w-0 flex-1 rounded-full bg-muted px-4 text-body outline-none" />
            <button disabled={busy || !text.trim()} className="flex h-11 w-11 items-center justify-center rounded-full bg-primary text-primary-foreground disabled:opacity-40" aria-label={t('common.send')}>
              <Icon name="sendBold" size={20} />
            </button>
          </form>
        </>
      )}
    </>
  );
}
