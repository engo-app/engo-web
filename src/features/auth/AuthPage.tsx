import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { motion } from 'motion/react';
import { toast } from 'sonner';
import { BrandLogo } from '@/components/common/BrandLogo';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { LoginForm } from './components/LoginForm';
import { RegisterForm } from './components/RegisterForm';

export type AuthMode = 'login' | 'register';

const AUTH_TABS = [
  { id: 'login', label: 'Đăng nhập', to: '/login' },
  { id: 'register', label: 'Đăng ký', to: '/register' },
] as const;

interface AuthPageProps {
  mode: AuthMode;
}

function GoogleIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="size-4 shrink-0"
      fill="none"
    >
      <path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09Z"
        fill="#4285F4"
      />
      <path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23Z"
        fill="#34A853"
      />
      <path
        d="M5.84 14.09A6.97 6.97 0 0 1 5.48 12c0-.72.13-1.43.36-2.09V7.07H2.18A10.97 10.97 0 0 0 1 12c0 1.77.42 3.45 1.18 4.93l3.66-2.84Z"
        fill="#FBBC05"
      />
      <path
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53Z"
        fill="#EA4335"
      />
    </svg>
  );
}

export function AuthPage({ mode }: AuthPageProps) {
  const navigate = useNavigate();
  const isLogin = mode === 'login';

  return (
    <div className="flex min-h-screen flex-col justify-between bg-canvas p-4 sm:p-8">
      {/* Header: Quay lại trang chủ */}
      <header className="mx-auto flex h-6 w-full max-w-[1280px] items-center">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-[13px] font-medium tracking-[-0.01em] text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" strokeWidth={1.7} />
          <span>Quay lại trang chủ</span>
        </Link>
      </header>

      {/* Main Content: Logo + Card */}
      <main className="flex flex-1 flex-col items-center justify-center py-8">
        <div className="flex w-full max-w-[420px] flex-col items-center">
          <BrandLogo className="mb-6 text-[32px] leading-[1.18] tracking-[-0.025em]" />

          <section className="w-full rounded-[16px] border border-border bg-card p-6 sm:p-8">
            {/* Thanh chuyển chế độ dạng Pill trượt */}
            <div
              role="tablist"
              aria-label="Chế độ xác thực"
              className="grid grid-cols-2 rounded-full bg-track-pill p-1"
            >
              {AUTH_TABS.map((tab) => {
                const isActive = mode === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => {
                      if (!isActive) {
                        void navigate(tab.to, { replace: true });
                      }
                    }}
                    className={cn(
                      'relative z-10 cursor-pointer rounded-full py-2 text-center text-[13px] font-medium tracking-[-0.01em] transition-colors',
                      isActive
                        ? 'text-primary-foreground'
                        : 'text-foreground-soft hover:text-foreground',
                    )}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="auth-mode-pill"
                        transition={{
                          type: 'spring',
                          stiffness: 420,
                          damping: 32,
                        }}
                        className="absolute inset-0 -z-10 rounded-full bg-primary"
                      />
                    )}
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Tiêu đề & mô tả */}
            <div className="mt-6">
              <h1 className="font-heading text-[20px] leading-[1.5] font-semibold tracking-[-0.02em] text-foreground">
                {isLogin ? 'Chào mừng quay lại' : 'Tạo tài khoản Engo'}
              </h1>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                {isLogin
                  ? 'Tiếp tục hành trình học tiếng Anh mỗi ngày của bạn.'
                  : 'Bắt đầu hành trình học tiếng Anh mỗi ngày miễn phí.'}
              </p>
            </div>

            {/* Nút Google OAuth */}
            <Button
              type="button"
              variant="outline"
              onClick={() => toast.info('Đăng nhập bằng Google sẽ sớm ra mắt')}
              className="mt-6 h-10 w-full cursor-pointer gap-2.5 border-border bg-background text-[13px] font-medium text-foreground hover:bg-muted"
            >
              <GoogleIcon />
              <span>Tiếp tục với Google</span>
            </Button>

            {/* Đường phân cách */}
            <div className="my-6 flex items-center gap-3">
              <span className="h-px flex-1 bg-border" />
              <span className="text-xs text-muted-foreground">
                hoặc dùng email
              </span>
              <span className="h-px flex-1 bg-border" />
            </div>

            {/* Form Đăng nhập / Đăng ký */}
            {isLogin ? <LoginForm /> : <RegisterForm />}
          </section>

          {/* Điều khoản */}
          <p className="mt-6 max-w-[340px] text-center text-xs leading-relaxed text-muted-foreground">
            Bằng việc tiếp tục, bạn đồng ý với{' '}
            <button
              type="button"
              onClick={() => toast.info('Điều khoản sử dụng sẽ sớm cập nhật')}
              className="cursor-pointer underline underline-offset-2 transition-colors hover:text-foreground"
            >
              Điều khoản sử dụng
            </button>{' '}
            và{' '}
            <button
              type="button"
              onClick={() => toast.info('Chính sách bảo mật sẽ sớm cập nhật')}
              className="cursor-pointer underline underline-offset-2 transition-colors hover:text-foreground"
            >
              Chính sách bảo mật
            </button>
            .
          </p>
        </div>
      </main>

      <div className="h-4 w-full shrink-0" aria-hidden="true" />
    </div>
  );
}
