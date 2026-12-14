import { BrandLogo } from '@/components/common/BrandLogo';

const FOOTER_LINKS = [
  { label: 'Từ vựng', href: '#demo' },
  { label: 'Ngữ pháp', href: '#features' },
  { label: 'Cộng đồng', href: '#features' },
  { label: 'Điều khoản', href: '#terms' },
  { label: 'Bảo mật', href: '#privacy' },
] as const;

export function LandingFooter() {
  return (
    <footer className="w-full border-t border-border bg-background">
      <div className="mx-auto flex max-w-[1280px] flex-col items-center justify-between gap-4 px-4 py-8 sm:flex-row sm:px-8">
        <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6">
          <BrandLogo />
          <p className="text-xs text-muted-foreground">
            © 2025 engo. All rights reserved.
          </p>
        </div>

        <nav
          aria-label="Điều hướng chân trang"
          className="flex flex-wrap items-center justify-center gap-6"
        >
          {FOOTER_LINKS.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="text-[13px] font-medium tracking-[-0.01em] text-muted-foreground transition-colors hover:text-foreground"
            >
              {link.label}
            </a>
          ))}
        </nav>
      </div>
    </footer>
  );
}
