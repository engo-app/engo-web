import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Flame, LogOut, Menu, Settings, Shield, X } from 'lucide-react';
import { toast } from 'sonner';
import { BrandLogo } from '@/components/common/BrandLogo';
import { useLogoutMutation } from '@/features/auth/authApi';
import { useGetStudySummaryQuery } from '@/features/study/studyApi';
import { useGetMeQuery } from '@/features/user/meApi';
import { cn } from '@/lib/utils';

const WORKSPACE_TABS = [
  { label: 'Tổng quan', to: '/home' },
  { label: 'Thư viện', to: '/library' },
  { label: 'Ngữ pháp', to: '/grammar' },
  { label: 'Khám phá', to: '/explore' },
  { label: 'Ghi chú', to: '/notes' },
] as const;

export function WorkspaceLayout() {
  const navigate = useNavigate();
  const { data: user } = useGetMeQuery();
  const { data: studySummary } = useGetStudySummaryQuery();
  const [logout, { isLoading: isLoggingOut }] = useLogoutMutation();

  const [isAvatarMenuOpen, setIsAvatarMenuOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const avatarMenuRef = useRef<HTMLDivElement>(null);

  const displayName =
    user?.profile?.displayName?.trim() || user?.username || 'Bạn';
  const avatarLetter = displayName.charAt(0).toUpperCase();
  const streakDays = studySummary?.currentStreak ?? 0;

  useEffect(() => {
    if (!isAvatarMenuOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        avatarMenuRef.current &&
        !avatarMenuRef.current.contains(event.target as Node)
      ) {
        setIsAvatarMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsAvatarMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isAvatarMenuOpen]);

  const handleLogout = async () => {
    setIsAvatarMenuOpen(false);
    try {
      await logout().unwrap();
      toast.success('Đã đăng xuất');
    } catch {
      toast.info('Phiên đăng nhập đã kết thúc');
    } finally {
      void navigate('/login', { replace: true });
    }
  };

  return (
    <div className="min-h-screen bg-canvas text-foreground">
      <header className="sticky top-0 z-50 w-full border-b border-border bg-background">
        <div className="flex h-14 w-full items-center justify-between px-4 sm:px-10">
          {/* Trái: Logo + 5 tab điều hướng */}
          <div className="flex h-full items-center gap-8">
            <BrandLogo to="/home" />

            <nav
              aria-label="Điều hướng không gian học tập"
              className="hidden h-full items-center gap-6 md:flex"
            >
              {WORKSPACE_TABS.map((tab) => (
                <NavLink
                  key={tab.to}
                  to={tab.to}
                  className={({ isActive }) =>
                    cn(
                      'inline-flex h-full items-center border-t-2 border-b-2 border-t-transparent text-sm font-medium tracking-[-0.01em] whitespace-nowrap transition-colors',
                      isActive
                        ? 'border-b-foreground text-foreground'
                        : 'border-b-transparent text-foreground-soft hover:text-foreground',
                    )
                  }
                >
                  {tab.label}
                </NavLink>
              ))}
            </nav>
          </div>

          {/* Phải: Streak pill + Avatar dropdown + Menu di động */}
          <div className="flex items-center gap-3">
            <div
              title="Chuỗi ngày học liên tiếp"
              className="inline-flex h-8 items-center gap-1.5 rounded-full border border-border bg-background px-3 text-[13px] font-medium tracking-[-0.01em] text-foreground tabular-nums"
            >
              <Flame
                className="size-3.5 fill-brand text-brand"
                strokeWidth={1.6}
              />
              <span>{streakDays} ngày</span>
            </div>

            {/* Avatar + Dropdown */}
            <div ref={avatarMenuRef} className="relative flex items-center">
              <button
                type="button"
                aria-label={`Tài khoản ${displayName}`}
                aria-expanded={isAvatarMenuOpen}
                aria-haspopup="menu"
                onClick={() => setIsAvatarMenuOpen((prev) => !prev)}
                className="flex size-8 cursor-pointer items-center justify-center overflow-hidden rounded-full bg-primary text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90"
              >
                {user?.profile?.avatarUrl ? (
                  <img
                    src={user.profile.avatarUrl}
                    alt={displayName}
                    className="size-full object-cover"
                  />
                ) : (
                  avatarLetter
                )}
              </button>

              {isAvatarMenuOpen && (
                <div
                  role="menu"
                  className="absolute top-full right-0 mt-2 w-56 rounded-xl border border-border bg-background p-1.5 shadow-sm"
                >
                  <div className="px-2.5 py-2">
                    <p className="truncate text-sm font-medium text-foreground">
                      {displayName}
                    </p>
                    {user?.email && (
                      <p className="truncate text-xs text-muted-foreground">
                        {user.email}
                      </p>
                    )}
                  </div>

                  <div className="my-1 border-t border-border" />

                  <Link
                    to="/settings"
                    role="menuitem"
                    onClick={() => setIsAvatarMenuOpen(false)}
                    className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium text-foreground-soft transition-colors hover:bg-muted hover:text-foreground"
                  >
                    <Settings className="size-4" strokeWidth={1.6} />
                    Cài đặt tài khoản
                  </Link>

                  {user?.role === 'ADMIN' && (
                    <Link
                      to="/admin"
                      role="menuitem"
                      onClick={() => setIsAvatarMenuOpen(false)}
                      className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium text-foreground-soft transition-colors hover:bg-muted hover:text-foreground"
                    >
                      <Shield className="size-4" strokeWidth={1.6} />
                      Quản trị Admin
                    </Link>
                  )}

                  <div className="my-1 border-t border-border" />

                  <button
                    type="button"
                    role="menuitem"
                    disabled={isLoggingOut}
                    onClick={() => void handleLogout()}
                    className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium text-destructive transition-colors hover:bg-muted disabled:opacity-50"
                  >
                    <LogOut className="size-4" strokeWidth={1.6} />
                    {isLoggingOut ? 'Đang đăng xuất...' : 'Đăng xuất'}
                  </button>
                </div>
              )}
            </div>

            {/* Nút mở menu cho Mobile (< 768px) */}
            <button
              type="button"
              aria-label={isMobileMenuOpen ? 'Đóng menu' : 'Mở menu điều hướng'}
              aria-expanded={isMobileMenuOpen}
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
              className="inline-flex size-8 items-center justify-center rounded-full border border-border text-foreground hover:bg-muted md:hidden"
            >
              {isMobileMenuOpen ? (
                <X className="size-4" strokeWidth={1.7} />
              ) : (
                <Menu className="size-4" strokeWidth={1.7} />
              )}
            </button>
          </div>
        </div>

        {/* Menu thả xuống cho Mobile */}
        {isMobileMenuOpen && (
          <nav
            aria-label="Điều hướng di động"
            className="border-t border-border bg-background px-4 py-3 md:hidden"
          >
            <div className="flex flex-col gap-1">
              {WORKSPACE_TABS.map((tab) => (
                <NavLink
                  key={tab.to}
                  to={tab.to}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      'rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-muted text-foreground'
                        : 'text-foreground-soft hover:bg-muted hover:text-foreground',
                    )
                  }
                >
                  {tab.label}
                </NavLink>
              ))}
            </div>
          </nav>
        )}
      </header>

      <main className="min-h-[calc(100vh-56px)] bg-canvas">
        <Outlet />
      </main>
    </div>
  );
}
