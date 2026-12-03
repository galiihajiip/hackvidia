import type { Language } from '@/i18n';

export function timeAgo(ms: number | null | undefined, lang: Language = 'en'): string {
  if (!ms) return '';
  const s = Math.max(0, (Date.now() - ms) / 1000);
  const id = lang === 'id';
  if (s < 60) return id ? 'baru saja' : 'now';
  const m = s / 60;
  if (m < 60) return `${Math.floor(m)}${id ? 'm' : 'm'}`;
  const h = m / 60;
  if (h < 24) return `${Math.floor(h)}${id ? 'j' : 'h'}`;
  const d = h / 24;
  if (d < 7) return `${Math.floor(d)}${id ? 'h' : 'd'}`;
  return new Date(ms).toLocaleDateString(id ? 'id-ID' : 'en-US', { day: 'numeric', month: 'short' });
}

export function initials(name?: string) {
  return (name ?? '?')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join('');
}

export function cn(...parts: (string | false | null | undefined)[]) {
  return parts.filter(Boolean).join(' ');
}
