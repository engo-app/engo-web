import { Navigate, Outlet, useLocation } from 'react-router-dom';
import {
  selectAuthInitialized,
  selectCurrentUser,
  selectIsAuthenticated,
} from '@/features/auth/authSlice';
import { useGetMeQuery } from '@/features/user/meApi';
import { useAppSelector } from '@/store/hooks';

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
  const isInitialized = useAppSelector(selectAuthInitialized);
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const authUser = useAppSelector(selectCurrentUser);

  // Khi BE có GET /api/v1/me (ENGO-25), tự bổ sung profile chi tiết mà không làm gián đoạn phiên hiện tại
  const { data: meUser } = useGetMeQuery(undefined, {
    skip: !isInitialized || !isAuthenticated,
  });

  if (!isInitialized) {
    return <GuardLoadingSkeleton />;
  }

  if (!isAuthenticated || !authUser) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  const hasCompletedOnboarding = Boolean(
    meUser?.profile?.onboardingCompletedAt ?? authUser.onboardingCompleted,
  );

  if (
    requireOnboarding &&
    !hasCompletedOnboarding &&
    location.pathname !== '/onboarding'
  ) {
    return <Navigate to="/onboarding" replace />;
  }

  return <Outlet />;
}

export function GuestOnlyRoute() {
  const isInitialized = useAppSelector(selectAuthInitialized);
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const authUser = useAppSelector(selectCurrentUser);

  if (!isInitialized) {
    return null;
  }

  if (isAuthenticated && authUser) {
    return (
      <Navigate
        to={authUser.onboardingCompleted ? '/home' : '/onboarding'}
        replace
      />
    );
  }

  return <Outlet />;
}

export function AdminRoute() {
  const isInitialized = useAppSelector(selectAuthInitialized);
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const authUser = useAppSelector(selectCurrentUser);
  const { data: meUser } = useGetMeQuery(undefined, {
    skip: !isInitialized || !isAuthenticated,
  });

  if (!isInitialized) {
    return <GuardLoadingSkeleton />;
  }

  if (!isAuthenticated || !authUser) {
    return <Navigate to="/login" replace />;
  }

  const role = meUser?.role ?? authUser.role;
  if (role !== 'ADMIN') {
    return <Navigate to="/home" replace />;
  }

  return <Outlet />;
}
