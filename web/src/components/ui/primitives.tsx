import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn, initials } from '@/lib/format';
import { Icon } from './Icon';

/* ---------- Text: variants mirror theme.typography (headline/title/body/caption/mono) ---------- */
const textVariants = {
  headline: 'text-headline font-medium tracking-[-0.3px]',
  title: 'text-title font-medium tracking-[-0.3px]',
  body: 'text-body',
  caption: 'text-caption',
  mono: 'font-mono text-caption',
  muted: 'text-body text-muted-foreground',
} as const;

export function Text({
  as: Tag = 'p',
  variant = 'body',
  className,
  children,
}: {
  as?: 'p' | 'span' | 'h1' | 'h2' | 'h3' | 'div';
  variant?: keyof typeof textVariants;
  className?: string;
  children: ReactNode;
}) {
  return <Tag className={cn(textVariants[variant], className)}>{children}</Tag>;
}

/* ---------- Button: primary / secondary / ghost / destructive, pill shaped like the app ---------- */
const buttonVariants = {
  primary: 'bg-primary text-primary-foreground hover:opacity-90',
  secondary: 'bg-secondary text-secondary-foreground hover:bg-muted',
  ghost: 'bg-transparent text-foreground hover:bg-muted',
  destructive: 'bg-destructive text-destructive-foreground hover:opacity-90',
  outline: 'border border-border bg-transparent text-foreground hover:bg-muted',
} as const;
const buttonSizes = { sm: 'h-9 px-4 text-caption', md: 'h-11 px-5 text-body', lg: 'h-[52px] px-6 text-body' } as const;

export function Button({
  variant = 'primary',
  size = 'md',
  leading,
  block,
  className,
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: keyof typeof buttonVariants;
  size?: keyof typeof buttonSizes;
  leading?: ReactNode;
  block?: boolean;
}) {
  return (
    <button
      {...rest}
      className={cn(
        'inline-flex select-none items-center justify-center gap-2 rounded-full font-medium transition active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50',
        buttonVariants[variant],
        buttonSizes[size],
        block && 'w-full',
        className,
      )}
    >
      {leading}
      {children}
    </button>
  );
}

export function IconButton({ icon, label, className, size = 24, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { icon: string; label: string; size?: number }) {
  return (
    <button
      {...rest}
      aria-label={label}
      title={label}
      className={cn('inline-flex h-10 w-10 items-center justify-center rounded-full text-foreground transition hover:bg-muted active:scale-95', className)}
    >
      <Icon name={icon} size={size} />
    </button>
  );
}

/* ---------- Avatar ---------- */
export function Avatar({ src, name, size = 40, className, ring }: { src?: string | null; name?: string | null; size?: number; className?: string; ring?: boolean }) {
  return (
    <span
      className={cn('relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted font-medium text-muted-foreground', ring && 'ring-2 ring-flame ring-offset-2 ring-offset-background', className)}
      style={{ width: size, height: size, fontSize: Math.max(10, size * 0.36) }}
    >
      {src ? <img src={src} alt={name ?? ''} className="h-full w-full object-cover" loading="lazy" referrerPolicy="no-referrer" /> : initials(name ?? undefined)}
    </span>
  );
}

/* ---------- Card (radius card 24, shadow.card) ---------- */
export function Card({ className, children, onClick }: { className?: string; children: ReactNode; onClick?: () => void }) {
  return (
    <div onClick={onClick} className={cn('rounded-card border border-border bg-card shadow-card', onClick && 'cursor-pointer', className)}>
      {children}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('animate-pulse rounded-lg bg-muted', className)} />;
}

/* ---------- Segmented tabs (AppSegmentedTabs) ---------- */
export function SegmentedTabs<T extends string>({ tabs, value, onChange, className }: { tabs: { key: T; label: string }[]; value: T; onChange: (v: T) => void; className?: string }) {
  return (
    <div role="tablist" className={cn('inline-flex rounded-full bg-muted p-1', className)}>
      {tabs.map((t) => (
        <button
          key={t.key}
          role="tab"
          aria-selected={value === t.key}
          onClick={() => onChange(t.key)}
          className={cn(
            'h-8 rounded-full px-4 text-caption font-medium transition',
            value === t.key ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground',
          )}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}

export function EmptyState({ image, title, body, action }: { image?: string; title: string; body?: string; action?: ReactNode }) {
  return (
    <div className="mx-auto flex max-w-[280px] flex-col items-center py-16 text-center">
      {image && <img src={image} alt="" className="mb-4 h-28 w-28 object-contain" />}
      <p className="text-[19px] font-medium leading-6 tracking-[-0.3px]">{title}</p>
      {body && <p className="mt-2 text-body text-muted-foreground">{body}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function ErrorNote({ error, onRetry }: { error: Error | null; onRetry?: () => void }) {
  if (!error) return null;
  return (
    <div className="mx-4 my-3 flex items-center gap-3 rounded-lg border border-border bg-muted px-4 py-3 text-caption text-muted-foreground">
      <span className="flex-1">Gagal memuat: {error.message}</span>
      {onRetry && (
        <button onClick={onRetry} className="font-medium text-foreground underline">
          Coba lagi
        </button>
      )}
    </div>
  );
}

export function FlameBadge({ count, className }: { count: number; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-1 rounded-full bg-flame/10 px-2 py-0.5 text-caption font-medium text-flame', className)}>
      <Icon name="fireBold" size={14} />
      {count}
    </span>
  );
}
