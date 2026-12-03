import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router';
import { useI18n } from '@/i18n';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { useApi } from '@/lib/data';
import { cn, timeAgo } from '@/lib/format';
import type { ChatMessage, DmThread } from '@/lib/models';
import { ScreenHeader } from '@/components/shell/AppShell';
import { Avatar, EmptyState, ErrorNote, Skeleton } from '@/components/ui/primitives';
import { Icon } from '@/components/ui/Icon';

/**
 * Inbox. Phone: list → /inbox/:dmId. Tablet/desktop: list + conversation side by side.
 * New messages arrive by polling (every 3s in a thread, 10s for the list).
 */
export function InboxScreen() {
  const { t, language } = useI18n();
  const { dmId } = useParams();
  const threads = useApi<DmThread[]>('/dms', [], { pollMs: 10_000 });
  const [q, setQ] = useState('');
  const list = threads.data.filter((th) => !q || th.peerName.toLowerCase().includes(q.toLowerCase()));
  const thread = threads.data.find((th) => th.id === dmId);

  return (
    <div className="lg:flex lg:min-h-dvh">
      <div className={cn('min-w-0 lg:w-[340px] lg:shrink-0 lg:border-r lg:border-border', dmId && 'hidden lg:block')}>
        <ScreenHeader title={t('inbox.inboxTitle')}>
          <div className="px-4 pb-3">
            <label className="flex h-10 items-center gap-2 rounded-full bg-muted px-4 text-muted-foreground">
              <Icon name="search" size={18} />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('inbox.searchConversations')} className="min-w-0 flex-1 bg-transparent text-body text-foreground outline-none" />
            </label>
          </div>
        </ScreenHeader>
        <ErrorNote error={threads.error} onRetry={threads.reload} />
        {threads.loading && threads.data.length === 0 ? (
          Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex items-center gap-3 px-4 py-3">
              <Skeleton className="h-12 w-12 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-3 w-1/3" />
                <Skeleton className="h-3 w-2/3" />
              </div>
            </div>
          ))
        ) : list.length === 0 ? (
          <EmptyState image="/assets/icons/coffee-book.webp" title={t('inbox.noConversations')} body={t('inbox.startConversation')} />
        ) : (
          list.map((th) => (
            <Link key={th.id} to={`/inbox/${th.id}`} className={cn('flex items-center gap-3 px-4 py-3 transition hover:bg-muted', dmId === th.id && 'bg-muted')}>
              <Avatar src={th.peerAvatar} name={th.peerName} size={52} />
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline gap-2">
                  <span className={cn('truncate text-[15px]', th.unread > 0 && 'font-medium')}>{th.peerName}</span>
                  <span className="ml-auto shrink-0 text-caption text-muted-foreground">{timeAgo(th.lastMessageAt, language)}</span>
                </div>
                <p className={cn('truncate text-caption', th.unread > 0 ? 'text-foreground' : 'text-muted-foreground')}>{th.lastMessage ?? t('inbox.noMessagesYet')}</p>
              </div>
              {th.unread > 0 && dmId !== th.id && <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-flame" />}
            </Link>
          ))
        )}
      </div>

      <div className={cn('min-w-0 flex-1', !dmId && 'hidden lg:flex lg:items-center lg:justify-center')}>
        {dmId ? (
          <ChatPane key={dmId} dmId={dmId} thread={thread} onSent={threads.reload} />
        ) : (
          <EmptyState image="/assets/icons/streak-done.webp" title={t('inbox.selectChat')} body={t('inbox.selectChatDescription')} />
        )}
      </div>
    </div>
  );
}

function ChatPane({ dmId, thread, onSent }: { dmId: string; thread?: DmThread; onSent: () => void }) {
  const { user } = useAuth();
  const { t } = useI18n();
  const messages = useApi<ChatMessage[]>(`/dms/${dmId}/messages`, [], { pollMs: 3000 });
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  // Braces matter: newer browsers return a Promise from scrollIntoView, which React would treat as a cleanup.
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' });
  }, [messages.data.length]);

  const send = async () => {
    const body = text.trim();
    if (!body) return;
    setSending(true);
    try {
      const m = await api<ChatMessage>(`/dms/${dmId}/messages`, { method: 'POST', json: { text: body } });
      messages.setData((xs) => [...xs, m]);
      setText('');
      onSent();
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex h-[calc(100dvh-88px)] flex-col md:h-dvh">
      <ScreenHeader
        back
        title={
          <Link to={thread ? `/user/${thread.peerId}` : '#'} className="flex items-center gap-2">
            <Avatar src={thread?.peerAvatar} name={thread?.peerName} size={32} />
            <span className="truncate text-[17px]">{thread?.peerName ?? t('navigation.chat')}</span>
          </Link>
        }
      />
      <div className="flex-1 overflow-y-auto px-4 py-3">
        <ErrorNote error={messages.error} onRetry={messages.reload} />
        {messages.data.map((m) => {
          const mine = m.senderId === user?.id;
          return (
            <div key={m.id} className={cn('mb-1.5 flex', mine ? 'justify-end' : 'justify-start')}>
              <div className={cn('max-w-[78%] whitespace-pre-line rounded-bubble px-3.5 py-2 text-body', mine ? 'bg-bubble-mine' : 'bg-bubble-others')}>{m.text}</div>
            </div>
          );
        })}
        <div ref={endRef} />
      </div>
      <form
        className="flex items-center gap-2 border-t border-border bg-background px-3 py-2"
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
      >
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Message" className="h-11 min-w-0 flex-1 rounded-full bg-muted px-4 text-body outline-none" />
        <button disabled={sending || !text.trim()} className="flex h-11 w-11 items-center justify-center rounded-full bg-primary text-primary-foreground disabled:opacity-40" aria-label={t('common.send')}>
          <Icon name="sendBold" size={20} />
        </button>
      </form>
    </div>
  );
}
