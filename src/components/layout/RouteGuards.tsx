import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useGetMeQuery } from '@/features/user/meApi';

function GuardLoadingSkeleton() {
  return (
    <div className="min-h-screen bg-canvas">
      <div className="h-14 border-b border-border bg-background" />
      <div className="mx-auto max-w-[1360px] space-y-6 px-4 py-8 sm:px-10">
        <div className="h-9 w-72 animate-pulse rounded-lg bg-gallery" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.75fr_1fr]">
          <div className="h-80 animate-pulse rounded-xl bg-gallery" />
          <div className="h-80 animate-pulse rounded-xl bg-gallery" />
        </div>
      </div>
    </div>
  );
}

interface ProtectedRouteProps {
  requireOnboarding?: boolean;
}

export function ProtectedRoute({
  requireOnboarding = true,
}: ProtectedRouteProps) {
  const location = useLocation();
  const { data: user, isLoading, isError } = useGetMeQuery();

  if (isLoading) {
    return <GuardLoadingSkeleton />;
  }

  if (isError || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  const hasCompletedOnboarding = Boolean(user.profile?.onboardingCompletedAt);

  if (
    requireOnboarding &&
    !hasCompletedOnboarding &&
    location.pathname !== '/onboarding'
  ) {
    return <Navigate to="/onboarding" replace />;
  }

  return <Outlet />;
}

export function AdminRoute() {
  const { data: user, isLoading, isError } = useGetMeQuery();

  if (isLoading) {
    return <GuardLoadingSkeleton />;
  }

  if (isError || !user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role !== 'ADMIN') {
    return <Navigate to="/home" replace />;
  }

  return <Outlet />;
}
