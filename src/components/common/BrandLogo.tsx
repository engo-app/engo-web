import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';

interface BrandLogoProps {
  to?: string;
  className?: string;
}

export function BrandLogo({ to = '/', className }: BrandLogoProps) {
  return (
    <Link
      to={to}
      aria-label="Engo — Trang chủ"
      className={cn(
        'inline-flex items-baseline font-heading text-[28px] leading-8 font-bold tracking-[-0.04em] text-foreground select-none',
        className,
      )}
    >
      engo<span className="text-brand">.</span>
    </Link>
  );
}
