import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useI18n } from '@/i18n';
import { api } from '@/lib/api';
import { useApi } from '@/lib/data';
import type { Person } from '@/lib/models';
import { ScreenHeader } from '@/components/shell/AppShell';
import { Avatar, Button, ErrorNote, Skeleton } from '@/components/ui/primitives';
import { Icon } from '@/components/ui/Icon';
import ideas from '@/data/goal-ideas.json';

type Idea = { text: string; description: string; gradient: string; category: string };

/** Interest categories used by the native discover (tech_business, sports_fitness, …). */
const CATEGORIES = [
  { key: 'all', label: 'All', icon: null },
  { key: 'professional', label: 'Tech & Business', icon: '/assets/icons/interest-professional.webp', match: /hackathon|case|pitch|business|portfolio|coding|data|copywriting|freelance|online selling|investing|job|internship|networking|resume|linkedin|interview|leadership/i },
  { key: 'sports', label: 'Sports & Fitness', icon: '/assets/icons/interest-sports.webp', match: /run|marathon|strength|walking|weight|yoga|swim|cycl|push|pull|boxing|football|basketball|badminton|volleyball|martial|danc/i },
  { key: 'lifestyle', label: 'Lifestyle', icon: '/assets/icons/interest-lifestyle.webp', match: /sav|expense|budget|debt|emergency|meal|home|sleep|water|journal|gratitude|meditation|detox|cook|fashion|interior|driving|screen time/i },
  { key: 'social', label: 'Social & Creative', icon: '/assets/icons/interest-social.webp', match: /design|video|photo|content|guitar|piano|sing|writ|blog|podcast|draw|public speaking|branding|social media|chess|confidence/i },
] as const;

export function DiscoverScreen() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<(typeof CATEGORIES)[number]['key']>('all');
  const people = useApi<Person[]>(`/people${q ? `?q=${encodeURIComponent(q)}` : ''}`, []);

  const toggleFollow = async (p: Person) => {
    people.setData((xs) => xs.map((x) => (x.id === p.id ? { ...x, isFollowing: !x.isFollowing } : x)));
    try {
      await api(`/users/${p.id}/follow`, { method: 'POST' });
    } catch {
      people.reload();
    }
  };

  const list = useMemo(() => {
    const c = CATEGORIES.find((x) => x.key === cat);
    return (ideas as Idea[]).filter((i) => {
      if (q && !`${i.text} ${i.description}`.toLowerCase().includes(q.toLowerCase())) return false;
      if (c && 'match' in c && !c.match.test(i.text)) return false;
      return true;
    });
  }, [q, cat]);

  return (
    <>
      <ScreenHeader title={t('discover.discoverTitle')}>
        <div className="px-4 pb-3">
          <label className="flex h-11 items-center gap-2 rounded-full bg-muted px-4 text-muted-foreground">
            <Icon name="search" size={20} />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t('discover.searchPlaceholder')}
              className="h-full min-w-0 flex-1 bg-transparent text-body text-foreground outline-none placeholder:text-muted-foreground"
            />
          </label>
        </div>
        <div className="flex gap-2 overflow-x-auto px-4 pb-3 no-scrollbar">
          {CATEGORIES.map((c) => (
            <button
              key={c.key}
              onClick={() => setCat(c.key)}
              className={`flex h-9 shrink-0 items-center gap-2 rounded-full border px-3 text-caption font-medium transition ${
                cat === c.key ? 'border-foreground bg-foreground text-background' : 'border-border text-foreground hover:bg-muted'
              }`}
            >
              {c.icon && <img src={c.icon} alt="" className="h-5 w-5" />}
              {c.label}
            </button>
          ))}
        </div>
      </ScreenHeader>

      {cat === 'all' && (
        <section className="pt-2">
          <h2 className="px-4 pb-3 text-[17px] font-medium tracking-[-0.2px]">People</h2>
          <ErrorNote error={people.error} onRetry={people.reload} />
          <div className="flex gap-3 overflow-x-auto px-4 pb-4 no-scrollbar">
            {people.loading && people.data.length === 0
              ? Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-44 w-32 shrink-0 rounded-tile" />)
              : people.data.map((p) => (
                  <div key={p.id} className="flex w-32 shrink-0 flex-col items-center rounded-tile border border-border bg-card p-3 text-center">
                    <Link to={`/user/${p.id}`} className="flex w-full flex-col items-center">
                      <Avatar src={p.avatarUrl} name={p.name} size={56} />
                      <span className="mt-2 w-full truncate text-caption font-medium">{p.name}</span>
                      <span className="w-full truncate text-[11px] text-muted-foreground">@{p.handle}</span>
                    </Link>
                    <Button size="sm" variant={p.isFollowing ? 'secondary' : 'primary'} className="mt-2 h-8 w-full px-2" onClick={() => toggleFollow(p)}>
                      {p.isFollowing ? 'Following' : 'Follow'}
                    </Button>
                  </div>
                ))}
            {!people.loading && people.data.length === 0 && <p className="text-caption text-muted-foreground">Tidak ada orang yang cocok.</p>}
          </div>
        </section>
      )}

      <section className="px-4 pb-8 pt-2">
        <h2 className="mb-3 text-[17px] font-medium tracking-[-0.2px]">{t('discover.exploreGoals')}</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {list.map((idea) => (
            <div key={idea.text} className="overflow-hidden rounded-tile border border-border bg-card">
              <div className="relative h-24" style={{ background: idea.gradient }}>
                <div className="grain absolute inset-0 opacity-25 mix-blend-overlay" />
              </div>
              <div className="p-4">
                <p className="text-[15px] font-medium">{idea.text}</p>
                <p className="mt-1 line-clamp-2 text-caption text-muted-foreground">{idea.description}</p>
                <Button size="sm" className="mt-3" onClick={() => navigate(`/action/new?goal=${encodeURIComponent(idea.text)}`)}>
                  {t('home.startAction')}
                </Button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
