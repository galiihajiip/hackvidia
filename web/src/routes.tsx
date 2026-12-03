import { createBrowserRouter, Navigate, Outlet, useLocation } from 'react-router';
import { useAuth } from '@/lib/auth';
import { AppShell } from '@/components/shell/AppShell';
import { LandingScreen } from '@/screens/LandingScreen';
import { LoginScreen } from '@/screens/LoginScreen';
import { HomeScreen } from '@/screens/HomeScreen';
import { FeedScreen } from '@/screens/FeedScreen';
import { DiscoverScreen } from '@/screens/DiscoverScreen';
import { InboxScreen } from '@/screens/InboxScreen';
import { ProfileScreen } from '@/screens/ProfileScreen';
import { PostDetailScreen } from '@/screens/PostDetailScreen';
import { NotificationsScreen } from '@/screens/NotificationsScreen';
import { SettingsScreen } from '@/screens/SettingsScreen';
import { GoalCreateScreen } from '@/screens/GoalCreateScreen';
import { GoalDetailScreen } from '@/screens/GoalDetailScreen';
import { PendingScreen } from '@/screens/PendingScreen';
import { LegalScreen } from '@/screens/LegalScreen';
import { RouteError } from '@/screens/RouteError';

function Splash() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-background">
      <img src="/assets/branding/logo-transparent-black.png" alt="Aksa" className="h-16 w-16 animate-pulse dark:invert" />
    </div>
  );
}

function RequireAuth() {
  const { user, ready } = useAuth();
  const location = useLocation();
  if (!ready) return <Splash />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  return <Outlet />;
}

/** "/" is the public landing page when signed out, the Home tab when signed in. */
function RootIndex() {
  const { user, ready } = useAuth();
  if (!ready) return <Splash />;
  return user ? <AppShell /> : <LandingScreen />;
}

/** Native routes not ported yet (original expo-router file, original component). */
const pending: [path: string, title: string, source: string, component?: string][] = [
  ['/action/shared', 'Shared Action', 'action/shared.tsx', 'SharedActionScreen'],
  ['/app-icon', 'App Icon', 'app-icon.tsx', 'AppIconScreen'],
  ['/archived-rooms', 'Archived Rooms', 'archived-rooms.tsx'],
  ['/blocked-people', 'Blocked People', 'blocked-people.tsx', 'BlockedPeopleScreen'],
  ['/connections', 'Connections', 'connections.tsx', 'ConnectionsScreen'],
  ['/discover/groups', 'Groups', 'discover/groups.tsx', 'DiscoverGroupsScreen'],
  ['/invite', 'Invite', 'invite/index.tsx', 'InviteScreen'],
  ['/invite/:code', 'Invite', 'invite/[code].tsx'],
  ['/premium', 'Premium', 'premium.tsx', 'SubscriptionScreen'],
  ['/saved-posts', 'Saved Posts', 'saved-posts.tsx', 'SavedPostsScreen'],
  ['/verify/:requestId', 'Verify', 'verify/[requestId].tsx', 'FriendVerifyScreen'],
];

const appRoutes = [
  { path: 'feed', element: <FeedScreen /> },
  { path: 'discover', element: <DiscoverScreen /> },
  { path: 'inbox', element: <InboxScreen /> },
  { path: 'inbox/:dmId', element: <InboxScreen /> },
  { path: 'profile', element: <ProfileScreen /> },
  { path: 'user/:userId', element: <ProfileScreen /> },
  { path: 'post/:postId', element: <PostDetailScreen /> },
  { path: 'notifications', element: <NotificationsScreen /> },
  { path: 'settings', element: <SettingsScreen /> },
  { path: 'action/new', element: <GoalCreateScreen /> },
  { path: 'action/:goalSlug', element: <GoalDetailScreen /> },
  { path: 'action', element: <Navigate to="/" replace /> },
  ...pending.map(([path, title, source, component]) => ({ path, element: <PendingScreen title={title} source={source} component={component} /> })),
  { path: '*', element: <PendingScreen title="Not found" source="+not-found.tsx" /> },
];

export const router = createBrowserRouter([
  {
    errorElement: <RouteError />,
    children: [
      { path: '/login', element: <LoginScreen /> },
      { path: '/legal', element: <LegalScreen /> },
      // Landing page when signed out, Home tab when signed in.
      { path: '/', element: <RootIndex />, children: [{ index: true, element: <HomeScreen /> }] },
      { element: <RequireAuth />, children: [{ element: <AppShell />, children: appRoutes }] },
    ],
  },
]);
