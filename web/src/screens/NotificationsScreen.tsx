import { Link } from 'react-router';
import { useI18n } from '@/i18n';
import { api } from '@/lib/api';
import { useApi } from '@/lib/data';
import { timeAgo } from '@/lib/format';
import type { AppNotification } from '@/lib/models';
import { ScreenHeader } from '@/components/shell/AppShell';
import { Avatar, Button, EmptyState, ErrorNote, Skeleton } from '@/components/ui/primitives';

export function NotificationsScreen() {
  const { t, language } = useI18n();
  const list = useApi<AppNotification[]>('/notifications', []);

  const markAll = async () => {
    list.setData((xs) => xs.map((x) => ({ ...x, read: true })));
    await api('/notifications/read-all', { method: 'POST' }).catch(() => list.reload());
  };

  return (
    <>
      <ScreenHeader
        back
        title={t('notifications.notificationsTitle')}
        right={
          list.data.some((x) => !x.read) && (
            <Button variant="ghost" size="sm" onClick={markAll}>
              {t('notifications.markAllRead')}
            </Button>
          )
        }
      />
      <ErrorNote error={list.error} onRetry={list.reload} />
      {list.loading && list.data.length === 0 ? (
        Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex gap-3 px-4 py-3">
            <Skeleton className="h-11 w-11 rounded-full" />
            <Skeleton className="h-10 flex-1" />
          </div>
        ))
      ) : list.data.length === 0 ? (
        <EmptyState image="/assets/icons/review-check.webp" title={t('notifications.noNotifications')} />
      ) : (
        list.data.map((n) => (
          <Link key={n.id} to={n.href ?? '#'} className={`flex gap-3 px-4 py-3 transition hover:bg-muted ${n.read ? '' : 'bg-flame/[0.05]'}`}>
            <Avatar src={n.actorAvatar} name={n.actorName} size={44} />
            <div className="min-w-0 flex-1">
              <p className="text-body">
                {n.actorName && <span className="font-medium">{n.actorName} </span>}
                <span className="text-foreground/90">{n.body}</span>
              </p>
              <p className="mt-0.5 text-caption text-muted-foreground">{timeAgo(n.createdAtMs, language)}</p>
            </div>
            {!n.read && <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-flame" />}
          </Link>
        ))
      )}
    </>
  );
}
