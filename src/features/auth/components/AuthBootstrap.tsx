import { useEffect, type ReactNode } from 'react';
import { useRefreshMutation } from '@/features/auth/authApi';

// Cờ cấp module tránh React StrictMode gọi /auth/refresh 2 lần liên tiếp trong dev
let hasBootstrapped = false;

interface AuthBootstrapProps {
  children: ReactNode;
}

export function AuthBootstrap({ children }: AuthBootstrapProps) {
  const [refresh] = useRefreshMutation();

  useEffect(() => {
    if (hasBootstrapped) return;
    hasBootstrapped = true;
    void refresh();
  }, [refresh]);

  return <>{children}</>;
}
