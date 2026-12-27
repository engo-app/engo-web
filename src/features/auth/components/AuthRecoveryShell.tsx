import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { BrandLogo } from '@/components/common/BrandLogo';

interface AuthRecoveryShellProps {
  backTo: string;
  backLabel: string;
  children: ReactNode;
}

export function AuthRecoveryShell({
  backTo,
  backLabel,
  children,
}: AuthRecoveryShellProps) {
  return (
    <div className="flex min-h-screen flex-col justify-between bg-canvas p-4 sm:p-8">
      {/* Header: Link quay lại góc trên trái */}
      <header className="mx-auto flex h-6 w-full max-w-[1280px] items-center">
        <Link
          to={backTo}
          className="inline-flex items-center gap-1.5 text-[13px] font-medium tracking-[-0.01em] text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" strokeWidth={1.7} />
          {backLabel}
        </Link>
      </header>

      {/* Main Content: Logo + Auth Card 420px + Điều khoản */}
      <main className="mx-auto my-8 flex w-full max-w-[420px] flex-col items-center">
        <div className="mb-6">
          <BrandLogo className="text-[32px] leading-[1.18]" />
        </div>

        <div className="w-full rounded-[16px] border border-border bg-background p-6 sm:p-8">
          {children}
        </div>

        <p className="mt-6 max-w-[340px] text-center text-xs leading-[1.6] text-muted-foreground">
          Bằng việc tiếp tục, bạn đồng ý với{' '}
          <a
            href="#terms"
            className="underline underline-offset-2 transition-colors hover:text-foreground"
          >
            Điều khoản sử dụng
          </a>{' '}
          và{' '}
          <a
            href="#privacy"
            className="underline underline-offset-2 transition-colors hover:text-foreground"
          >
            Chính sách bảo mật
          </a>
          .
        </p>
      </main>

      {/* Bottom Spacer cân đối chiều dọc */}
      <div className="h-5 w-full" aria-hidden="true" />
    </div>
  );
}
