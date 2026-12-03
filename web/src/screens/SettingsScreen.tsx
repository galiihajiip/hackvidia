import { useState, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router';
import { useI18n, type Language } from '@/i18n';
import { api, uploadImage } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { useTheme, type ThemePref } from '@/lib/theme';
import { ScreenHeader } from '@/components/shell/AppShell';
import { Avatar, Button, SegmentedTabs } from '@/components/ui/primitives';
import { Icon } from '@/components/ui/Icon';

/** Settings: edit profile, appearance, language, terms & privacy, log out. */
export function SettingsScreen() {
  const { t, language, setLanguage } = useI18n();
  const { pref, setPref } = useTheme();
  const { user, logout, refresh } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState(user?.name ?? '');
  const [bio, setBio] = useState(user?.bio ?? '');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const save = async (patch: Record<string, string>) => {
    setSaving(true);
    try {
      await api('/auth/me', { method: 'PATCH', json: patch });
      await refresh();
      setSaved(true);
      setTimeout(() => setSaved(false), 1500);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <ScreenHeader back title={t('settings.settingsTitle')} />
      <div className="space-y-6 px-4 pb-10 pt-2">
        <Group title={t('settings.accountSettings')}>
          <div className="space-y-3 p-4">
            <div className="flex items-center gap-3">
              <label className="relative cursor-pointer" title="Change photo">
                <Avatar src={user?.avatarUrl} name={user?.name} size={60} />
                <span className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground">
                  <Icon name="pen" size={12} />
                </span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (f) await save({ avatarUrl: await uploadImage(f) });
                  }}
                />
              </label>
              <div className="min-w-0">
                <p className="truncate text-[17px] font-medium">{user?.name}</p>
                <p className="truncate text-caption text-muted-foreground">@{user?.handle}</p>
              </div>
            </div>
            <input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} placeholder="Name" className="h-11 w-full rounded-lg border border-border bg-muted px-4 text-body outline-none" />
            <textarea value={bio} onChange={(e) => setBio(e.target.value)} maxLength={280} rows={2} placeholder={t('profile.bio')} className="w-full rounded-lg border border-border bg-muted px-4 py-3 text-body outline-none" />
            <Button size="sm" disabled={saving} onClick={() => save({ name, bio })}>
              {saved ? t('common.saved') : t('common.save')}
            </Button>
          </div>
        </Group>

        <Group title={t('settings.appearance')}>
          <Row icon="palette" label={t('settings.theme')}>
            <SegmentedTabs<ThemePref>
              tabs={[
                { key: 'light', label: t('settings.themeLight') },
                { key: 'dark', label: t('settings.themeDark') },
                { key: 'system', label: t('settings.themeSystem') },
              ]}
              value={pref}
              onChange={setPref}
            />
          </Row>
          <Row icon="global" label={t('settings.language')}>
            <SegmentedTabs<Language>
              tabs={[
                { key: 'en', label: 'EN' },
                { key: 'id', label: 'ID' },
              ]}
              value={language}
              onChange={setLanguage}
            />
          </Row>
        </Group>

        <Group title={t('settings.about')}>
          <LinkRow to="/legal?doc=terms" icon="shield" label={t('settings.terms')} />
          <LinkRow to="/legal?doc=privacy" icon="lock" label={t('settings.privacy')} />
          <a href="mailto:privacy@aksaspace.com?subject=Aksa%20feedback" className="block hover:bg-muted">
            <Row icon="letter" label={t('settings.sendFeedback')}>
              <Icon name="altArrowRight" size={20} className="text-muted-foreground" />
            </Row>
          </a>
        </Group>

        <Button
          variant="secondary"
          block
          leading={<Icon name="logout" size={20} />}
          onClick={async () => {
            await logout();
            navigate('/', { replace: true });
          }}
        >
          {t('settings.logOut')}
        </Button>
        <p className="text-center text-caption text-muted-foreground">Aksa Web · v2.0.0</p>
      </div>
    </>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="mb-2 px-1 text-caption font-medium uppercase tracking-wide text-muted-foreground">{title}</h2>
      <div className="divide-y divide-border overflow-hidden rounded-card border border-border bg-card">{children}</div>
    </section>
  );
}

function Row({ icon, label, children }: { icon: string; label: string; children?: ReactNode }) {
  return (
    <div className="flex min-h-14 flex-wrap items-center gap-3 px-4 py-2.5">
      <Icon name={icon} size={22} className="text-muted-foreground" />
      <span className="flex-1 text-body">{label}</span>
      {children}
    </div>
  );
}

function LinkRow({ to, icon, label }: { to: string; icon: string; label: string }) {
  return (
    <Link to={to} className="block hover:bg-muted">
      <Row icon={icon} label={label}>
        <Icon name="altArrowRight" size={20} className="text-muted-foreground" />
      </Row>
    </Link>
  );
}
