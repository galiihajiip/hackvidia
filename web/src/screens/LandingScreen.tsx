import { useEffect, useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { Avatar } from '@/components/ui/primitives';
import { Icon } from '@/components/ui/Icon';

/**
 * Landing page, recreated from aksaspace.com ("Aksa - Social Action Platform with AI Agent").
 * Same structure: rotating "I will … with a photo every day" hero, demo check-in card,
 * awards, footer. The CTA goes to the web login instead of the app stores.
 */
const ACTIONS = [
  { text: 'read 20 pages', icon: '/assets/icons/book-ribbon.webp', done: 'Read 20 Pages', photo: '/assets/welcome/read-1.jpg', who: 'Salsa', avatar: '/assets/welcome/salsa.jpg' },
  { text: 'run 5K', icon: '/assets/icons/running.webp', done: 'Run 5K', photo: '/assets/welcome/run-1.jpg', who: 'Tari', avatar: '/assets/welcome/tari.jpg' },
  { text: 'cook a meal', icon: '/assets/icons/cooking-pot.webp', done: 'Cook a Meal', photo: '/assets/welcome/cook-1.jpg', who: 'Rani', avatar: '/assets/welcome/rani.jpg' },
  { text: 'write 500 words', icon: '/assets/icons/notes-pen.webp', done: 'Write 500 Words', photo: '/assets/welcome/read-2.jpg', who: 'Nadya', avatar: '/assets/welcome/nadya.jpg' },
];

function Chip({ icon, children, className = '' }: { icon?: string; children: ReactNode; className?: string }) {
  return (
    <span className={`mx-1 inline-flex translate-y-[-0.08em] items-center gap-2 rounded-full border border-border bg-card px-3 py-0.5 align-middle shadow-card sm:px-4 ${className}`}>
      {icon && <img src={icon} alt="" className="h-[0.9em] w-[0.9em] object-contain" />}
      {children}
    </span>
  );
}

export function LandingScreen() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((n) => (n + 1) % ACTIONS.length), 2600);
    return () => clearInterval(t);
  }, []);
  const a = ACTIONS[i];

  return (
    <div className="min-h-dvh bg-background text-foreground">
      {/* Nav */}
      <header className="sticky top-0 z-30 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-5">
          <Link to="/" className="flex items-center gap-2">
            <img src="/assets/branding/logo-transparent-black.png" alt="" className="h-8 w-8 dark:invert" />
            <img src="/assets/branding/wordmark-aksa.png" alt="Aksa" className="h-5 dark:invert" />
          </Link>
          <nav className="ml-auto hidden items-center gap-6 text-body text-muted-foreground sm:flex">
            <a href="#how" className="hover:text-foreground">How it works</a>
            <a href="#awards" className="hover:text-foreground">About</a>
            <a href="#faq" className="hover:text-foreground">FAQ</a>
          </nav>
          <Link to="/login" className="ml-auto inline-flex h-10 items-center rounded-full bg-primary px-5 text-body font-medium text-primary-foreground transition hover:opacity-90 sm:ml-0">
            Log in
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 pb-20 pt-10 lg:grid-cols-[1.1fr_0.9fr] lg:pt-20">
          <div>
            <p className="mb-6 inline-flex items-center gap-2 rounded-full bg-muted px-3 py-1 text-caption text-muted-foreground">
              <Icon name="fireBold" size={14} className="text-flame" /> Social Action Platform
            </p>
            <h1 className="text-[40px] font-medium leading-[1.25] tracking-[-1px] sm:text-[56px] lg:text-[64px]">
              I will
              <Chip icon={a.icon} className="text-flame">
                <span key={a.text} className="animate-[fadeUp_.45s_ease]">
                  {a.text}
                </span>
              </Chip>
              with a
              <Chip icon="/assets/icons/camera.webp">photo</Chip>
              every
              <Chip icon="/assets/icons/checklist.webp">day</Chip>
            </h1>
            <p className="mt-6 max-w-lg text-[17px] leading-7 text-muted-foreground">
              Keep your action with the #1 social platform for action. Commit to one small action, prove it with a photo, and build a streak together with your favorite people.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link to="/login" className="inline-flex h-[52px] items-center gap-2 rounded-full bg-primary px-7 text-[16px] font-medium text-primary-foreground shadow-card transition hover:opacity-90">
                Start your action <Icon name="altArrowRight" size={20} />
              </Link>
              <div className="flex items-center gap-2 text-caption text-muted-foreground">
                <span className="flex -space-x-2">
                  {['tari', 'salsa', 'rani', 'fajar'].map((n) => (
                    <img key={n} src={`/assets/welcome/${n}.jpg`} alt="" className="h-8 w-8 rounded-full border-2 border-background object-cover" />
                  ))}
                </span>
                Free · works on any device
              </div>
            </div>
          </div>

          {/* Demo check-in card */}
          <div className="relative mx-auto w-full max-w-[380px]">
            <div className="relative overflow-hidden rounded-[32px] shadow-[0_30px_80px_-20px_rgba(0,0,0,0.35)]">
              <img src="/assets/card-styles/golden-hour.webp" alt="" className="absolute inset-0 h-full w-full object-cover" />
              <div className="relative p-5">
                <p className="rounded-2xl bg-white/70 px-4 py-3 text-[15px] leading-6 text-zinc-900 backdrop-blur">
                  I will <b className="font-medium">“{a.text}”</b> with a 📷 photo every ✅ day
                </p>
                <div className="mt-4 overflow-hidden rounded-card bg-white text-zinc-900 shadow-card">
                  <div className="flex items-center gap-3 px-4 pt-4">
                    <Avatar src={a.avatar} name={a.who} size={36} />
                    <div className="flex-1">
                      <p className="text-[15px] font-medium leading-5">{a.who}</p>
                      <p className="text-caption text-zinc-500">2m ago</p>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#E86316]/10 px-2 py-0.5 text-caption font-medium text-[#E86316]">
                      <Icon name="fireBold" size={14} /> 12
                    </span>
                  </div>
                  <div className="px-4 pb-2 pt-3">
                    <p className="text-[17px] font-medium">{a.done}</p>
                    <p className="text-caption text-zinc-500">Done for today.</p>
                  </div>
                  <img key={a.photo} src={a.photo} alt="" className="aspect-[4/3] w-full animate-[fadeIn_.5s_ease] object-cover" />
                  <div className="grid grid-cols-3 divide-x divide-zinc-200 py-3 text-center">
                    {[
                      ['Streak', '12'],
                      ['Actions', '1'],
                      ['Day', '12'],
                    ].map(([k, v]) => (
                      <div key={k}>
                        <p className="text-[17px] font-medium">{v}</p>
                        <p className="text-caption text-zinc-500">{k}</p>
                      </div>
                    ))}
                  </div>
                </div>
                <p className="mt-4 px-1 text-[14px] leading-5 text-zinc-800">
                  I did “{a.text}” and proved it with a 📷 photo as I do everyday.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="border-t border-border bg-muted/50">
        <div className="mx-auto max-w-6xl px-5 py-20">
          <h2 className="text-[32px] font-medium tracking-[-0.5px]">How Aksa works</h2>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {[
              { img: '/assets/icons/target-goal.webp', title: 'Pick one action', body: 'Read, run, cook, study, pray — choose a small action you want to do every day.' },
              { img: '/assets/icons/camera.webp', title: 'Prove it with a photo', body: 'Check in with a photo as proof. Each check-in counts as a day in your journey.' },
              { img: '/assets/icons/streak-done.webp', title: 'Keep the streak together', body: 'Friends see your progress in the feed, cheer you on and nudge you when you slip.' },
            ].map((s, n) => (
              <div key={s.title} className="rounded-card border border-border bg-card p-6">
                <img src={s.img} alt="" className="h-16 w-16 object-contain" />
                <p className="mt-4 text-caption text-muted-foreground">Step {n + 1}</p>
                <p className="mt-1 text-[19px] font-medium tracking-[-0.3px]">{s.title}</p>
                <p className="mt-2 text-body text-muted-foreground">{s.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Awards */}
      <section id="awards" className="mx-auto max-w-6xl px-5 py-16">
        <p className="text-center text-caption uppercase tracking-[0.2em] text-muted-foreground">Recognized by</p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
          {[
            ['Action AI', 'Underdogs · Winner 2026'],
            ['KMI Award', 'Diktisaintek · Winner 2026'],
          ].map(([name, label]) => (
            <div key={name} className="flex items-center gap-3 rounded-full border border-border px-5 py-3">
              <img src="/assets/icons/trophy-star.webp" alt="" className="h-8 w-8" />
              <div>
                <p className="text-[15px] font-medium">{name}</p>
                <p className="text-caption text-muted-foreground">{label}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="border-t border-border">
        <div className="mx-auto max-w-3xl px-5 py-20">
          <h2 className="text-[32px] font-medium tracking-[-0.5px]">FAQ</h2>
          <div className="mt-8 divide-y divide-border rounded-card border border-border">
            {[
              ['Is Aksa free?', 'Yes. Create goals, check in with photos and follow friends for free.'],
              ['Do I need to install an app?', 'No. Aksa runs in your browser on phone, tablet and desktop. Add it to your home screen for an app-like experience.'],
              ['What counts as proof?', 'A photo of your action. Each day you check in adds to your streak and your journey day count.'],
              ['Can I try it first?', 'Yes — use a demo account on the login page to explore with sample data.'],
            ].map(([q, ans]) => (
              <details key={q} className="group px-5 py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between text-[16px] font-medium">
                  {q}
                  <Icon name="altArrowDown" size={20} className="text-muted-foreground transition group-open:rotate-180" />
                </summary>
                <p className="mt-2 text-body text-muted-foreground">{ans}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="mx-auto max-w-6xl px-5 pb-20">
        <div className="relative overflow-hidden rounded-[32px] bg-primary px-8 py-14 text-center text-primary-foreground">
          <h2 className="text-[32px] font-medium tracking-[-0.5px] sm:text-[40px]">Start day 1 today.</h2>
          <p className="mx-auto mt-3 max-w-md text-primary-foreground/70">One small action, every day, with people who keep you going.</p>
          <Link to="/login" className="mt-8 inline-flex h-[52px] items-center gap-2 rounded-full bg-primary-foreground px-7 font-medium text-primary transition hover:opacity-90">
            Open Aksa <Icon name="altArrowRight" size={20} />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-4 px-5 py-8 text-caption text-muted-foreground">
          <span>Aksa ©2026</span>
          <Link to="/legal?doc=terms" className="hover:text-foreground">Terms</Link>
          <Link to="/legal?doc=privacy" className="hover:text-foreground">Privacy</Link>
          <span className="ml-auto flex items-center gap-4">
            <a href="https://instagram.com/aksa.social" target="_blank" rel="noreferrer" className="hover:text-foreground">Instagram</a>
            <a href="https://wa.me/6287743025271" target="_blank" rel="noreferrer" className="hover:text-foreground">WhatsApp</a>
          </span>
        </div>
      </footer>
    </div>
  );
}
