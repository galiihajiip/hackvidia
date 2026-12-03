import { Link, useNavigate } from 'react-router';
import { useI18n } from '@/i18n';
import { useApi } from '@/lib/data';
import type { Goal, HomeData } from '@/lib/models';
import { ScreenHeader } from '@/components/shell/AppShell';
import { Button, EmptyState, ErrorNote, FlameBadge, IconButton, Skeleton } from '@/components/ui/primitives';
import { Icon } from '@/components/ui/Icon';

export const FALLBACK_GRADIENTS = [
  'linear-gradient(135deg, #f97316, #fb923c, #ffedd5)',
  'linear-gradient(135deg, #8b5cf6, #c084fc, #ede9fe)',
  'linear-gradient(135deg, #10b981, #34d399, #ecfccb)',
  'linear-gradient(135deg, #0ea5e9, #38bdf8, #e0f2fe)',
  'linear-gradient(135deg, #f43f5e, #fb7185, #ffe4e6)',
  'linear-gradient(135deg, #6366f1, #818cf8, #e0e7ff)',
];

/** HomeTab: daily rail + grid of goal tiles + add goal. */
export function HomeScreen() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const home = useApi<HomeData>('/home', { goals: [], streak: 0, activeDays: [] });
  const { goals, streak, activeDays } = home.data;

  return (
    <>
      <ScreenHeader
        title={t('navigation.home')}
        right={
          <div className="flex items-center gap-1">
            {streak > 0 && <FlameBadge count={streak} />}
            <IconButton icon="bell" label="Notifications" className="md:hidden" onClick={() => navigate('/notifications')} />
            <IconButton icon="plus" label={t('home.addGoal')} onClick={() => navigate('/action/new')} />
          </div>
        }
      />

      <DailyRail activeDays={activeDays} />
      <ErrorNote error={home.error} onRetry={home.reload} />

      <section className="px-4 pb-6 pt-2">
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="text-[17px] font-medium tracking-[-0.2px]">{t('home.activeGoals')}</h2>
          {goals.length > 0 && (
            <span className="text-caption text-muted-foreground">
              {goals.filter((g) => g.doneToday).length}/{goals.length} {t('home.completedToday').toLowerCase()}
            </span>
          )}
        </div>

        {home.loading && goals.length === 0 ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="aspect-[3/4] rounded-tile" />
            ))}
          </div>
        ) : goals.length === 0 ? (
          <EmptyState
            image="/assets/icons/target-goal.webp"
            title={t('home.noGoalsYet')}
            body={t('home.noGoalsSubtitle')}
            action={<Button onClick={() => navigate('/action/new')}>{t('home.addGoal')}</Button>}
          />
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-2 lg:grid-cols-3">
            {goals.map((g, i) => (
              <GoalTile key={g.id} goal={g} index={i} />
            ))}
            <button
              onClick={() => navigate('/action/new')}
              className="flex aspect-[3/4] flex-col items-center justify-center gap-2 rounded-tile border border-dashed border-border text-muted-foreground transition hover:bg-muted hover:text-foreground"
            >
              <Icon name="plus" size={28} />
              <span className="text-caption font-medium">{t('home.addGoal')}</span>
            </button>
          </div>
        )}
      </section>
    </>
  );
}

function GoalTile({ goal, index }: { goal: Goal; index: number }) {
  const { t } = useI18n();
  return (
    <Link to={`/action/${goal.id}`} className="group relative block aspect-[3/4] overflow-hidden rounded-tile shadow-card">
      {goal.imageUrl ? (
        <img src={goal.imageUrl} alt="" className="absolute inset-0 h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]" loading="lazy" />
      ) : (
        <div className="absolute inset-0" style={{ background: goal.gradient ?? FALLBACK_GRADIENTS[index % FALLBACK_GRADIENTS.length] }} />
      )}
      <div className="grain absolute inset-0 opacity-20 mix-blend-overlay" />
      <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-b from-transparent to-black/60" />
      {goal.emoji && <span className="absolute left-3 top-3 text-2xl">{goal.emoji}</span>}
      {goal.doneToday ? (
        <span className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-full bg-white text-black" title={t('home.completedToday')}>
          <Icon name="checkBold" size={18} />
        </span>
      ) : (
        <span className="absolute right-3 top-3 rounded-full bg-black/35 px-2 py-0.5 text-[11px] font-medium text-white backdrop-blur">{t('home.tapToStart')}</span>
      )}
      <div className="absolute inset-x-3 bottom-3 text-white">
        <p className="line-clamp-2 text-[17px] font-medium leading-[21px] tracking-[-0.3px]">{goal.title}</p>
        <p className="mt-1 text-caption text-white/80">{goal.streak > 0 ? `🔥 ${goal.streak} ${t('home.streakCount')}` : goal.totalDays > 0 ? `${goal.totalDays} ${t('home.activeDays')}` : 'Start day 1'}</p>
      </div>
    </Link>
  );
}

/** HomeDailyRail: last 7 days, filled when the user checked in that day. */
function DailyRail({ activeDays }: { activeDays: string[] }) {
  const { language } = useI18n();
  const done = new Set(activeDays);
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() - (6 - i));
    return d;
  });
  const key = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

  return (
    <div className="flex justify-between gap-1 px-4 pb-4 pt-1">
      {days.map((d, i) => {
        const hit = done.has(key(d));
        return (
          <div key={key(d)} className="flex flex-1 flex-col items-center gap-1.5">
            <span className="text-[11px] uppercase tracking-wide text-muted-foreground">{d.toLocaleDateString(language === 'id' ? 'id-ID' : 'en-US', { weekday: 'short' })}</span>
            <span
              className={`flex h-10 w-10 items-center justify-center rounded-full text-caption font-medium ${
                hit ? 'bg-flame text-white' : i === 6 ? 'border-2 border-foreground' : 'bg-muted text-muted-foreground'
              }`}
            >
              {hit ? <Icon name="fireBold" size={18} /> : d.getDate()}
            </span>
          </div>
        );
      })}
    </div>
  );
}
