import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { useApi } from '@/lib/data';
import type { Me } from '@/lib/models';
import { Avatar, Button } from '@/components/ui/primitives';

const WELCOME = ['run-1', 'read-1', 'cook-1', 'run-2', 'read-2', 'cook-2'];

type DemoAccount = { email: string; name: string; avatarUrl: string | null };

/** Login: one-click demo accounts + email/password (accounts live in the API database). */
export function LoginScreen() {
  const { user, ready, login, refresh } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const demos = useApi<DemoAccount[]>('/auth/demo-accounts', []);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const from = (location.state as { from?: string } | null)?.from ?? '/';

  if (ready && user) return <Navigate to={from} replace />;

  const run = async (key: string, fn: () => Promise<unknown>) => {
    setBusy(key);
    setError(null);
    try {
      await fn();
      await refresh();
      navigate(from, { replace: true });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(null);
    }
  };

  const main = demos.data[0];
  const others = demos.data.slice(1);

  return (
    <div className="grid min-h-dvh bg-background lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-muted lg:block">
        <div className="absolute inset-0 grid grid-cols-3 gap-3 p-6">
          {WELCOME.map((w, i) => (
            <img key={w} src={`/assets/welcome/${w}.jpg`} alt="" className={`h-full w-full rounded-card object-cover ${i % 2 ? 'translate-y-10' : ''}`} />
          ))}
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
        <p className="absolute bottom-10 left-10 right-10 max-w-md text-[28px] font-medium leading-9 tracking-[-0.5px] text-white">
          Keep your action with the #1 social platform for action
        </p>
      </div>

      <div className="flex flex-col justify-center px-6 py-12 sm:px-12">
        <div className="mx-auto w-full max-w-[380px]">
          <Link to="/" aria-label="Aksa home">
            <img src="/assets/branding/logo-transparent-black.png" alt="Aksa" className="mb-8 h-14 w-14 dark:invert" />
          </Link>
          <h1 className="text-headline font-medium tracking-[-0.3px]">Welcome to Aksa</h1>
          <p className="mt-2 whitespace-pre-line text-body text-muted-foreground">{'Keep your action with\nthe #1 social platform for action'}</p>

          {main && (
            <div className="mt-8">
              <Button size="lg" block disabled={!!busy} onClick={() => run('demo', () => api<Me>('/auth/demo', { method: 'POST', json: { email: main.email } }))}>
                {busy === 'demo' ? 'Signing In...' : 'Masuk dengan akun demo'}
              </Button>
              {others.length > 0 && (
                <>
                  <p className="mt-5 text-caption text-muted-foreground">Atau masuk sebagai:</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {others.map((d) => (
                      <button
                        key={d.email}
                        disabled={!!busy}
                        onClick={() => run(d.email, () => api<Me>('/auth/demo', { method: 'POST', json: { email: d.email } }))}
                        className="inline-flex items-center gap-2 rounded-full border border-border py-1 pl-1 pr-3 text-caption transition hover:bg-muted disabled:opacity-50"
                      >
                        <Avatar src={d.avatarUrl} name={d.name} size={26} />
                        {busy === d.email ? '…' : d.name}
                      </button>
                    ))}
                  </div>
                </>
              )}
              <div className="my-6 flex items-center gap-3 text-caption text-muted-foreground">
                <span className="h-px flex-1 bg-border" /> atau dengan email <span className="h-px flex-1 bg-border" />
              </div>
            </div>
          )}

          <form
            className={`flex flex-col gap-3 ${main ? '' : 'mt-8'}`}
            onSubmit={(e) => {
              e.preventDefault();
              run('email', () => login(email.trim(), password));
            }}
          >
            <input
              type="email"
              autoComplete="username"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-[52px] rounded-full border border-border bg-muted px-5 text-body outline-none focus:border-foreground/40"
            />
            <input
              type="password"
              autoComplete="current-password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-[52px] rounded-full border border-border bg-muted px-5 text-body outline-none focus:border-foreground/40"
            />
            <Button size="lg" variant={main ? 'secondary' : 'primary'} block disabled={!!busy || !email || !password}>
              {busy === 'email' ? 'Signing In...' : 'Sign in with email'}
            </Button>
          </form>

          {error && <p className="mt-4 rounded-lg bg-destructive/10 px-4 py-3 text-caption text-destructive">{error}</p>}

          <p className="mt-8 text-center text-caption text-muted-foreground">
            By continuing, you agree to our <Link to="/legal?doc=terms" className="text-foreground underline">Terms of Service</Link> and{' '}
            <Link to="/legal?doc=privacy" className="text-foreground underline">Privacy Policy</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
