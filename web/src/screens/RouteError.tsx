import { useRouteError } from 'react-router';
import { Button, EmptyState } from '@/components/ui/primitives';

/** Shown instead of a blank page when a screen throws while rendering. */
export function RouteError() {
  const error = useRouteError() as Error | undefined;
  if (import.meta.env.DEV) console.error(error);
  return (
    <div className="flex min-h-dvh items-center justify-center bg-background px-6">
      <EmptyState
        image="/assets/icons/heavy-toolbox.webp"
        title="Ada yang error"
        body={import.meta.env.DEV ? error?.message : 'Coba muat ulang halaman.'}
        action={<Button onClick={() => window.location.reload()}>Muat ulang</Button>}
      />
    </div>
  );
}
