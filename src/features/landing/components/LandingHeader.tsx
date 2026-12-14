import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Menu, X } from 'lucide-react';
import { motion } from 'motion/react';
import { BrandLogo } from '@/components/common/BrandLogo';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const NAV_ITEMS = [
  { id: 'vocab', label: 'Từ vựng', href: '#demo' },
  { id: 'grammar', label: 'Ngữ pháp', href: '#features' },
  { id: 'explore', label: 'Khám phá', href: '#features' },
  { id: 'ai', label: 'AI Studio', href: '#demo' },
] as const;

type NavItemId = (typeof NAV_ITEMS)[number]['id'];

interface LandingHeaderProps {
  isAuthenticated?: boolean;
}

export function LandingHeader({ isAuthenticated = false }: LandingHeaderProps) {
  const [activeId, setActiveId] = useState<NavItemId>('vocab');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur-sm">
      <div className="mx-auto grid h-[72px] max-w-[1280px] grid-cols-2 items-center px-4 sm:px-8 md:grid-cols-[1fr_auto_1fr]">
        {/* Trái: Logo */}
        <div className="flex items-center">
          <BrandLogo />
        </div>

        {/* Giữa: Cụm pill trượt kiểu Apple (Desktop) */}
        <nav
          aria-label="Điều hướng chính"
          className="hidden justify-center md:flex"
        >
          <div className="inline-flex items-center rounded-full bg-track-pill p-1">
            {NAV_ITEMS.map((item) => {
              const isActive = activeId === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={() => setActiveId(item.id)}
                  className={cn(
                    'relative z-10 rounded-full px-4 py-1.5 text-[13px] font-medium tracking-[-0.01em] whitespace-nowrap transition-colors',
                    isActive
                      ? 'text-primary-foreground'
                      : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId="landing-nav-pill"
                      transition={{
                        type: 'spring',
                        stiffness: 420,
                        damping: 32,
                      }}
                      className="absolute inset-0 -z-10 rounded-full bg-primary"
                    />
                  )}
                  {item.label}
                </a>
              );
            })}
          </div>
        </nav>

        {/* Phải: Nút hành động + Nút mở menu trên Mobile */}
        <div className="flex items-center justify-end gap-2.5">
          {isAuthenticated ? (
            <Link to="/home" className={buttonVariants({ variant: 'default' })}>
              Vào học ngay
              <ArrowRight className="size-3.5" strokeWidth={1.7} />
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className={cn(
                  buttonVariants({ variant: 'outline' }),
                  'hidden sm:inline-flex',
                )}
              >
                Đăng nhập
              </Link>
              <Link
                to="/register"
                className={buttonVariants({ variant: 'default' })}
              >
                Bắt đầu
                <ArrowRight className="size-3.5" strokeWidth={1.7} />
              </Link>
            </>
          )}

          <button
            type="button"
            aria-label={isMobileMenuOpen ? 'Đóng menu' : 'Mở menu điều hướng'}
            aria-expanded={isMobileMenuOpen}
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            className="inline-flex size-9 items-center justify-center rounded-full border border-border text-foreground hover:bg-muted md:hidden"
          >
            {isMobileMenuOpen ? (
              <X className="size-4" strokeWidth={1.7} />
            ) : (
              <Menu className="size-4" strokeWidth={1.7} />
            )}
          </button>
        </div>
      </div>

      {/* Menu thả xuống cho Mobile (< 768px) */}
      {isMobileMenuOpen && (
        <nav
          aria-label="Điều hướng di động"
          className="border-t border-border bg-background px-4 py-3 md:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.id}
                href={item.href}
                onClick={() => {
                  setActiveId(item.id);
                  setIsMobileMenuOpen(false);
                }}
                className={cn(
                  'rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                  activeId === item.id
                    ? 'bg-muted text-foreground'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                )}
              >
                {item.label}
              </a>
            ))}
            {!isAuthenticated && (
              <Link
                to="/login"
                onClick={() => setIsMobileMenuOpen(false)}
                className="mt-1 rounded-lg border border-border px-3 py-2 text-center text-sm font-medium text-foreground hover:bg-muted sm:hidden"
              >
                Đăng nhập
              </Link>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
