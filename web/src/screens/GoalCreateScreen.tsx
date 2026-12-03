import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { useI18n } from '@/i18n';
import { api } from '@/lib/api';
import { cn } from '@/lib/format';
import type { Goal } from '@/lib/models';
import ideas from '@/data/goal-ideas.json';
import { ScreenHeader } from '@/components/shell/AppShell';
import { Button } from '@/components/ui/primitives';
import { FALLBACK_GRADIENTS } from './HomeScreen';

type Idea = { text: string; description: string; gradient: string };
const EMOJIS = ['📚', '🏃', '🍳', '✍️', '🧘', '💻', '🏋️', '🎸', '🙏', '💧', '😴', '🎨'];

/** /action/new — GoalCreationScreen: pick an idea or write your own, then choose proof type. */
export function GoalCreateScreen() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const preset = (ideas as Idea[]).find((i) => i.text === params.get('goal'));
  const [title, setTitle] = useState(preset?.text ?? '');
  const [description, setDescription] = useState(preset?.description ?? '');
  const [emoji, setEmoji] = useState(EMOJIS[0]);
  const [gradient, setGradient] = useState(preset?.gradient ?? FALLBACK_GRADIENTS[0]);
  const [proofType, setProofType] = useState<'photo' | 'text'>('photo');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      const goal = await api<Goal>('/goals', { method: 'POST', json: { title, description, emoji, gradient, proofType } });
      navigate(`/action/${goal.id}`, { replace: true });
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  };

  return (
    <>
      <ScreenHeader back title="New Action" />
      <div className="space-y-6 px-4 pb-10">
        {/* Preview tile */}
        <div className="relative h-40 overflow-hidden rounded-tile shadow-card" style={{ background: gradient }}>
          <div className="grain absolute inset-0 opacity-25 mix-blend-overlay" />
          <span className="absolute left-4 top-4 text-3xl">{emoji}</span>
          <div className="absolute inset-x-4 bottom-4 text-white drop-shadow">
            <p className="text-[19px] font-medium tracking-[-0.3px]">{title || 'Your action'}</p>
            <p className="text-caption text-white/85">Start day 1</p>
          </div>
        </div>

        <label className="block">
          <span className="text-caption font-medium text-muted-foreground">I will…</span>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={80}
            placeholder="read 20 pages"
            className="mt-1.5 h-12 w-full rounded-lg border border-border bg-muted px-4 text-body outline-none focus:border-foreground/40"
          />
        </label>
        <label className="block">
          <span className="text-caption font-medium text-muted-foreground">Description (optional)</span>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={280}
            rows={2}
            className="mt-1.5 w-full rounded-lg border border-border bg-muted px-4 py-3 text-body outline-none focus:border-foreground/40"
          />
        </label>

        <div>
          <span className="text-caption font-medium text-muted-foreground">Icon & color</span>
          <div className="mt-2 flex flex-wrap gap-2">
            {EMOJIS.map((e) => (
              <button key={e} onClick={() => setEmoji(e)} className={cn('h-10 w-10 rounded-full text-xl transition', emoji === e ? 'bg-foreground/10 ring-2 ring-foreground' : 'bg-muted hover:bg-foreground/5')}>
                {e}
              </button>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {FALLBACK_GRADIENTS.map((g) => (
              <button key={g} onClick={() => setGradient(g)} aria-label="color" className={cn('h-9 w-9 rounded-full transition', gradient === g && 'ring-2 ring-foreground ring-offset-2 ring-offset-background')} style={{ background: g }} />
            ))}
          </div>
        </div>

        <div>
          <span className="text-caption font-medium text-muted-foreground">Proof</span>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {[
              { k: 'photo' as const, img: '/assets/icons/camera.webp', label: 'Photo', sub: 'Show it with a photo' },
              { k: 'text' as const, img: '/assets/icons/notes-pen.webp', label: 'Note', sub: 'Write a short reflection' },
            ].map((o) => (
              <button key={o.k} onClick={() => setProofType(o.k)} className={cn('flex items-center gap-3 rounded-tile border p-3 text-left transition', proofType === o.k ? 'border-foreground bg-muted' : 'border-border hover:bg-muted')}>
                <img src={o.img} alt="" className="h-10 w-10" />
                <span>
                  <span className="block text-[15px] font-medium">{o.label}</span>
                  <span className="block text-caption text-muted-foreground">{o.sub}</span>
                </span>
              </button>
            ))}
          </div>
        </div>

        {!preset && (
          <div>
            <span className="text-caption font-medium text-muted-foreground">{t('discover.exploreGoals')}</span>
            <div className="mt-2 flex flex-wrap gap-2">
              {(ideas as Idea[]).slice(0, 18).map((i) => (
                <button
                  key={i.text}
                  onClick={() => {
                    setTitle(i.text);
                    setDescription(i.description);
                    setGradient(i.gradient);
                  }}
                  className="rounded-full border border-border px-3 py-1.5 text-caption hover:bg-muted"
                >
                  {i.text}
                </button>
              ))}
            </div>
          </div>
        )}

        {error && <p className="rounded-lg bg-destructive/10 px-4 py-3 text-caption text-destructive">{error}</p>}
        <Button size="lg" block disabled={busy || !title.trim()} onClick={submit}>
          {busy ? t('common.loading') : t('home.startAction')}
        </Button>
      </div>
    </>
  );
}
