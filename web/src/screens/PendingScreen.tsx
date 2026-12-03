import { useLocation } from 'react-router';
import { ScreenHeader } from '@/components/shell/AppShell';
import { EmptyState } from '@/components/ui/primitives';

/**
 * Placeholder for native routes not yet ported. `source` is the original expo-router
 * file and `component` the original screen name. To read the original logic, see
 * docs/recovery/RECOVERY.md ("Porting the remaining screens").
 */
export function PendingScreen({ title, source, component }: { title: string; source: string; component?: string }) {
  const { pathname } = useLocation();
  return (
    <>
      <ScreenHeader back title={title} />
      <EmptyState
        image="/assets/icons/whiteboard-plan.webp"
        title="Segera hadir di web"
        body={`Layar ini belum dimigrasi dari aplikasi mobile. Sumber asli: app/${source}${component ? ` (${component})` : ''}.`}
      />
      <p className="text-center font-mono text-caption text-muted-foreground">{pathname}</p>
    </>
  );
}
