import { useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { legal, type LegalKey } from '@/data/legal';
import { SegmentedTabs } from '@/components/ui/primitives';
import { Icon } from '@/components/ui/Icon';

/** /legal?doc=terms|privacy — public page, reachable signed in or out (original legal.tsx / LegalScreen). */
export function LegalScreen() {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const key: LegalKey = params.get('doc') === 'privacy' ? 'privacy' : 'terms';
  const doc = legal[key];

  useEffect(() => {
    document.title = `${doc.title} - Aksa`;
    window.scrollTo(0, 0);
    return () => {
      document.title = 'Aksa';
    };
  }, [doc.title]);

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <header className="sticky top-0 z-30 bg-background/85 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-3xl items-center gap-3 px-4">
          <button
            onClick={() => (history.length > 1 ? navigate(-1) : navigate('/'))}
            className="-ml-2 flex h-10 w-10 items-center justify-center rounded-full hover:bg-muted"
            aria-label="Back"
          >
            <Icon name="altArrowLeft" size={24} />
          </button>
          <Link to="/" className="flex items-center gap-2">
            <img src="/assets/branding/logo-transparent-black.png" alt="" className="h-7 w-7 dark:invert" />
            <img src="/assets/branding/wordmark-aksa.png" alt="Aksa" className="h-4 dark:invert" />
          </Link>
          <SegmentedTabs<LegalKey>
            className="ml-auto"
            tabs={[
              { key: 'terms', label: 'Terms' },
              { key: 'privacy', label: 'Privacy' },
            ]}
            value={key}
            onChange={(k) => setParams({ doc: k }, { replace: true })}
          />
        </div>
      </header>

      <article className="mx-auto max-w-3xl px-5 pb-20 pt-8">
        <h1 className="text-[32px] font-medium tracking-[-0.5px]">Aksa {doc.title}</h1>
        <p className="mt-1 text-caption text-muted-foreground">Last updated: {doc.updated}</p>
        <p className="mt-6 text-body leading-7 text-muted-foreground">{doc.intro}</p>

        {doc.sections.map((s) => (
          <section key={s.title} className="mt-10">
            <h2 className="text-[19px] font-medium tracking-[-0.3px]">{s.title}</h2>
            {s.body.map((b, i) =>
              Array.isArray(b) ? (
                <ul key={i} className="mt-3 list-disc space-y-1.5 pl-5 text-body leading-7 text-muted-foreground">
                  {b.map((li) => (
                    <li key={li}>{li}</li>
                  ))}
                </ul>
              ) : (
                <p key={i} className="mt-3 text-body leading-7 text-muted-foreground">
                  {b}
                </p>
              ),
            )}
          </section>
        ))}

        <p className="mt-12 border-t border-border pt-6 text-caption text-muted-foreground">
          {key === 'terms' ? (
            <>
              See also our <Link to="/legal?doc=privacy" className="text-foreground underline">Privacy Policy</Link>.
            </>
          ) : (
            <>
              See also our <Link to="/legal?doc=terms" className="text-foreground underline">Terms of Use</Link>.
            </>
          )}
        </p>
      </article>
    </div>
  );
}
