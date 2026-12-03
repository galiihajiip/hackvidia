import type { ReactNode } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router';
import { useI18n } from '@/i18n';
import { useAuth } from '@/lib/auth';
import { cn } from '@/lib/format';
import { Avatar } from '../ui/primitives';
import { Icon } from '../ui/Icon';

/**
 * Tabs match the native DockTabsLayout: home, feed, discover, inbox, profile.
 * Icons are the original tab-bar PNGs, used as CSS masks so they follow the theme.
 *
 * Breakpoints
 *   < md  (phone)   : bottom dock, like the app
 *   md–xl (tablet)  : 76px icon rail on the left, centered column
 *   ≥ xl  (desktop) : 248px labelled sidebar
 */
const TABS = [
  { to: '/', key: 'home', icon: 'home', label: 'navigation.home' },
  { to: '/feed', key: 'feed', icon: 'feed', label: 'navigation.feed' },
  { to: '/discover', key: 'discover', icon: 'discover', label: 'navigation.discover' },
  { to: '/inbox', key: 'inbox', icon: 'chat', label: 'navigation.chat' },
  { to: '/profile', key: 'profile', icon: 'profile', label: 'navigation.profile' },
] as const;

function TabGlyph({ icon, active, size = 26 }: { icon: string; active: boolean; size?: number }) {
  const url = `/assets/tab-bar/${icon}${active ? '-selected' : ''}@3x.png`;
  return <span aria-hidden className="tab-mask inline-block" style={{ width: size, height: size, maskImage: `url(${url})`, WebkitMaskImage: `url(${url})` }} />;
}

function isActive(pathname: string, to: string) {
  return to === '/' ? pathname === '/' : pathname === to || pathname.startsWith(`${to}/`);
}

export function AppShell() {
  const { pathname } = useLocation();
  const { t } = useI18n();
  const { user } = useAuth();
  const navigate = useNavigate();
  /** Split-view routes (inbox list + conversation) use the full width on large screens. */
  const wide = pathname.startsWith('/inbox');

  const tabIcon = (tab: (typeof TABS)[number], active: boolean) =>
    tab.key === 'profile' && user?.avatarUrl ? (
      <Avatar src={user.avatarUrl} name={user.name} size={26} className={cn(active && 'ring-2 ring-foreground')} />
    ) : (
      <TabGlyph icon={tab.icon} active={active} />
    );

  return (
    <div className="min-h-dvh bg-background text-foreground">
      {/* Tablet rail + desktop sidebar */}
      <nav className="fixed inset-y-0 left-0 z-30 hidden w-[76px] flex-col items-center border-r border-border bg-background py-5 md:flex xl:w-[248px] xl:items-stretch xl:px-4">
        <NavLink to="/" className="mb-6 flex items-center gap-2 px-2 xl:px-3">
          <img src="/assets/branding/logo-transparent-black.png" alt="Aksa" className="h-8 w-8 dark:invert" />
          <img src="/assets/branding/wordmark-aksa.png" alt="" className="hidden h-5 dark:invert xl:block" />
        </NavLink>
        <div className="flex flex-1 flex-col gap-1">
          {TABS.map((tab) => {
            const active = isActive(pathname, tab.to);
            return (
              <NavLink
                key={tab.key}
                to={tab.to}
                className={cn(
                  'flex h-12 items-center justify-center gap-4 rounded-full transition xl:justify-start xl:px-3',
                  active ? 'text-foreground' : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                )}
                title={t(tab.label)}
              >
                {tabIcon(tab, active)}
                <span className={cn('hidden text-body xl:inline', active && 'font-medium')}>{t(tab.label)}</span>
              </NavLink>
            );
          })}
          <NavLink
            to="/notifications"
            className={({ isActive: a }) =>
              cn('flex h-12 items-center justify-center gap-4 rounded-full transition xl:justify-start xl:px-3', a ? 'text-foreground' : 'text-muted-foreground hover:bg-muted hover:text-foreground')
            }
            title={t('notifications.title')}
          >
            <Icon name="bell" size={26} />
            <span className="hidden text-body xl:inline">{t('notifications.title')}</span>
          </NavLink>
        </div>
        <button
          onClick={() => navigate('/action/new')}
          className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-card transition hover:opacity-90 xl:mx-0 xl:w-full xl:gap-2"
          aria-label={t('home.addGoal')}
        >
          <Icon name="plus" size={22} />
          <span className="hidden font-medium xl:inline">{t('home.addGoal')}</span>
        </button>
        <NavLink to="/settings" className="mt-2 flex h-12 items-center justify-center gap-4 rounded-full text-muted-foreground hover:bg-muted hover:text-foreground xl:justify-start xl:px-3" title={t('navigation.settings')}>
          <Icon name="settings" size={24} />
          <span className="hidden text-body xl:inline">{t('navigation.settings')}</span>
        </NavLink>
      </nav>

      {/* Content */}
      <div className="md:pl-[76px] xl:pl-[248px]">
        <div className={cn('mx-auto w-full', wide ? 'max-w-[1100px]' : 'max-w-[640px]')}>
          <main className={cn('min-w-0 pb-[calc(88px+env(safe-area-inset-bottom))] md:pb-10', wide && 'lg:pb-0')}>
            <Outlet />
          </main>
        </div>
      </div>

      {/* Phone bottom dock (BottomDock) */}
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-[var(--dock-bg)] pb-safe backdrop-blur-xl md:hidden">
        <div className="mx-auto flex h-[60px] max-w-[520px] items-center justify-around px-2">
          {TABS.map((tab) => {
            const active = isActive(pathname, tab.to);
            return (
              <NavLink key={tab.key} to={tab.to} aria-label={t(tab.label)} className={cn('flex h-12 w-14 items-center justify-center rounded-full transition active:scale-90', active ? 'text-foreground' : 'text-muted-foreground')}>
                {tabIcon(tab, active)}
              </NavLink>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

/** Sticky screen header used by tab screens and stack pages. */
export function ScreenHeader({ title, back, right, children }: { title?: ReactNode; back?: boolean; right?: ReactNode; children?: ReactNode }) {
  const navigate = useNavigate();
  return (
    <header className="sticky top-0 z-20 bg-background/85 backdrop-blur-xl">
      <div className="flex h-14 items-center gap-2 px-4">
        {back && (
          <button onClick={() => (history.length > 1 ? navigate(-1) : navigate('/'))} className="-ml-2 flex h-10 w-10 items-center justify-center rounded-full hover:bg-muted" aria-label="Back">
            <Icon name="altArrowLeft" size={24} />
          </button>
        )}
        <h1 className="min-w-0 flex-1 truncate text-headline font-medium tracking-[-0.3px]">{title}</h1>
        {right}
      </div>
      {children}
    </header>
  );
}
