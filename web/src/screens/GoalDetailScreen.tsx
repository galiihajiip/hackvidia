import { useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { useI18n } from '@/i18n';
import { api, uploadImage } from '@/lib/api';
import { useApi } from '@/lib/data';
import type { Goal, Post } from '@/lib/models';
import { ScreenHeader } from '@/components/shell/AppShell';
import { PostCard, PostSkeleton } from '@/components/feed/PostCard';
import { Avatar, Button, EmptyState, ErrorNote, IconButton } from '@/components/ui/primitives';
import { Icon } from '@/components/ui/Icon';

type GoalPage = { goal: Goal; owner: { id: string; name: string; handle: string; avatarUrl: string | null }; posts: Post[]; isOwner: boolean };

/** /action/:goalId — goal room: streak stats, daily check-in with photo proof, history. */
export function GoalDetailScreen() {
  const { goalSlug: id } = useParams();
  const { t } = useI18n();
  const navigate = useNavigate();
  const page = useApi<GoalPage | null>(id ? `/goals/${id}` : null, null);
  const g = page.data?.goal;

  const archive = async () => {
    if (!confirm('Arsipkan goal ini?')) return;
    await api(`/goals/${id}`, { method: 'DELETE' });
    navigate('/', { replace: true });
  };

  return (
    <>
      <ScreenHeader back title={g?.title ?? t('action.actionRoom')} right={page.data?.isOwner && <IconButton icon="trash" label="Archive" onClick={archive} />} />
      <ErrorNote error={page.error} onRetry={page.reload} />
      {page.loading && !g ? (
        <PostSkeleton />
      ) : !g || !page.data ? (
        <EmptyState title="Goal tidak ditemukan" />
      ) : (
        <>
          <section className="px-4">
            <div className="relative overflow-hidden rounded-card p-5 text-white shadow-card" style={{ background: g.gradient ?? '#18181b' }}>
              {g.imageUrl && <img src={g.imageUrl} alt="" className="absolute inset-0 h-full w-full object-cover" />}
              <div className="absolute inset-0 bg-gradient-to-b from-black/10 to-black/60" />
              <div className="relative">
                <Link to={`/user/${page.data.owner.id}`} className="inline-flex items-center gap-2 text-caption text-white/90">
                  <Avatar src={page.data.owner.avatarUrl} name={page.data.owner.name} size={24} /> {page.data.owner.name}
                </Link>
                <p className="mt-10 text-[13px] text-white/80">I will</p>
                <p className="text-[26px] font-medium leading-8 tracking-[-0.5px]">
                  {g.emoji} {g.title}
                </p>
                <p className="mt-1 text-caption text-white/80">with a {g.proofType === 'photo' ? '📷 photo' : '📝 note'} every ✅ day</p>
                <div className="mt-5 grid grid-cols-3 rounded-tile bg-white/15 py-3 text-center backdrop-blur">
                  <Stat label={t('profile.streak')} value={g.streak} />
                  <Stat label={t('home.activeDays')} value={g.totalDays} />
                  <Stat label="Day" value={g.totalDays + (g.doneToday ? 0 : 1)} />
                </div>
              </div>
            </div>
            {g.description && <p className="mt-3 text-body text-muted-foreground">{g.description}</p>}
          </section>

          {page.data.isOwner && <CheckIn goal={g} onDone={page.reload} />}

          <h2 className="mt-6 border-b border-border px-4 pb-2 text-[17px] font-medium tracking-[-0.2px]">Journey</h2>
          {page.data.posts.length === 0 ? (
            <EmptyState image="/assets/icons/streak-done.webp" title="Belum ada check-in" body="Check-in pertama akan jadi Day 1." />
          ) : (
            page.data.posts.map((p) => <PostCard key={p.id} post={p} compact />)
          )}
        </>
      )}
    </>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <p className="text-[19px] font-medium">{value}</p>
      <p className="text-[11px] uppercase tracking-wide text-white/80">{label}</p>
    </div>
  );
}

function CheckIn({ goal, onDone }: { goal: Goal; onDone: () => void }) {
  const { t } = useI18n();
  const fileRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [content, setContent] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (goal.doneToday) {
    return (
      <div className="mx-4 mt-4 flex items-center gap-3 rounded-tile bg-flame/10 px-4 py-3 text-flame">
        <Icon name="checkBold" size={22} />
        <span className="text-[15px] font-medium">{t('home.completedToday')} — 🔥 {goal.streak}</span>
      </div>
    );
  }

  const pick = (f: File | undefined) => {
    if (!f) return;
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      const photoUrl = file ? await uploadImage(file) : undefined;
      await api(`/goals/${goal.id}/checkins`, { method: 'POST', json: { content, photoUrl } });
      setFile(null);
      setPreview(null);
      setContent('');
      onDone();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const needsPhoto = goal.proofType === 'photo';
  return (
    <section className="mx-4 mt-4 rounded-card border border-border bg-card p-4">
      <p className="text-[17px] font-medium tracking-[-0.2px]">{t('action.dailyTask')}</p>
      <p className="text-caption text-muted-foreground">{t('action.proofPrompt')}</p>
      <input ref={fileRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => pick(e.target.files?.[0])} />
      {preview ? (
        <button onClick={() => fileRef.current?.click()} className="mt-3 block w-full overflow-hidden rounded-tile">
          <img src={preview} alt="" className="max-h-80 w-full object-cover" />
        </button>
      ) : (
        <button onClick={() => fileRef.current?.click()} className="mt-3 flex h-36 w-full flex-col items-center justify-center gap-2 rounded-tile border border-dashed border-border text-muted-foreground transition hover:bg-muted">
          <img src="/assets/icons/camera.webp" alt="" className="h-12 w-12" />
          <span className="text-caption font-medium">{needsPhoto ? `${t('action.uploadProof')} (wajib)` : t('action.uploadProof')}</span>
        </button>
      )}
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        rows={2}
        placeholder={t('action.reflectionPlaceholder')}
        className="mt-3 w-full rounded-lg border border-border bg-muted px-4 py-3 text-body outline-none focus:border-foreground/40"
      />
      {error && <p className="mt-2 text-caption text-destructive">{error}</p>}
      <Button className="mt-3" block disabled={busy || (needsPhoto && !file) || (!needsPhoto && !content.trim() && !file)} onClick={submit}>
        {busy ? t('action.claiming') : t('action.submitClaim')}
      </Button>
    </section>
  );
}
