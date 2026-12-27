import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AlertCircle, Check, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useAppSelector } from '@/store/hooks';
import { getApiErrorMessage } from '@/types/api';
import { useVerifyEmailMutation } from './authApi';
import { selectIsAuthenticated } from './authSlice';
import { AuthRecoveryShell } from './components/AuthRecoveryShell';

type VerifyStatus = 'loading' | 'success' | 'error';

export function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token')?.trim() ?? '';
  const isAuthenticated = useAppSelector(selectIsAuthenticated);

  const [verifyEmail] = useVerifyEmailMutation();
  const attemptedTokenRef = useRef<string | null>(null);

  const [status, setStatus] = useState<VerifyStatus>(
    token ? 'loading' : 'error',
  );
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(
    token
      ? null
      : 'Liên kết xác thực email thiếu mã xác nhận hoặc không hợp lệ.',
  );

  useEffect(() => {
    if (!token) {
      setStatus('error');
      setErrorMessage(
        'Liên kết xác thực email thiếu mã xác nhận hoặc không hợp lệ.',
      );
      return;
    }

    if (attemptedTokenRef.current === token) {
      return;
    }
    attemptedTokenRef.current = token;

    setStatus('loading');
    setErrorMessage(null);

    verifyEmail({ token })
      .unwrap()
      .then((res) => {
        setSuccessMessage(res.message);
        setStatus('success');
        toast.success(res.message || 'Xác thực email thành công!');
      })
      .catch((error: unknown) => {
        const message = getApiErrorMessage(
          error,
          'Liên kết xác thực không hợp lệ hoặc đã hết hạn.',
        );
        setErrorMessage(message);
        setStatus('error');
        toast.error(message);
      });
  }, [token, verifyEmail]);

  return (
    <AuthRecoveryShell backTo="/" backLabel="Quay lại trang chủ">
      {status === 'loading' && (
        <div className="flex flex-col items-center gap-5 py-4 text-center">
          <div className="flex size-11 items-center justify-center rounded-full bg-gallery text-foreground">
            <Loader2 className="size-5 animate-spin" strokeWidth={1.7} />
          </div>
          <div className="space-y-1.5">
            <h1 className="font-heading text-[20px] leading-[30px] font-semibold text-foreground">
              Đang xác thực email...
            </h1>
            <p className="text-sm leading-[22px] text-muted-foreground">
              Vui lòng đợi trong giây lát, chúng tôi đang kiểm tra liên kết xác
              minh của bạn.
            </p>
          </div>
        </div>
      )}

      {status === 'success' && (
        <div className="flex flex-col items-center gap-5 text-center">
          <div className="flex size-11 items-center justify-center rounded-full border border-[#a7f3d0] bg-[#ecfdf5] text-ok">
            <Check className="size-5" strokeWidth={2} />
          </div>

          <div className="space-y-1.5">
            <h1 className="font-heading text-[20px] leading-[30px] font-semibold text-foreground">
              Xác thực email thành công!
            </h1>
            <p className="text-sm leading-[22px] text-muted-foreground">
              {successMessage ??
                'Địa chỉ email của bạn đã được xác minh. Tài khoản của bạn đã sẵn sàng sử dụng trọn vẹn các tính năng trên Engo.'}
            </p>
          </div>

          <div className="flex w-full flex-col gap-2.5">
            {isAuthenticated ? (
              <>
                <Link
                  to="/home"
                  className={cn(
                    buttonVariants({ variant: 'default' }),
                    'h-10 w-full',
                  )}
                >
                  Bắt đầu học ngay
                </Link>
                <Link
                  to="/settings"
                  className={cn(
                    buttonVariants({ variant: 'outline' }),
                    'h-10 w-full',
                  )}
                >
                  Đi tới Cài đặt tài khoản
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className={cn(
                    buttonVariants({ variant: 'default' }),
                    'h-10 w-full',
                  )}
                >
                  Đăng nhập ngay
                </Link>
                <Link
                  to="/"
                  className={cn(
                    buttonVariants({ variant: 'outline' }),
                    'h-10 w-full',
                  )}
                >
                  Về trang chủ
                </Link>
              </>
            )}
          </div>
        </div>
      )}

      {status === 'error' && (
        <div className="flex flex-col items-center gap-5 text-center">
          <div className="flex size-11 items-center justify-center rounded-full border border-[#fecaca] bg-[#fef2f2] text-destructive">
            <AlertCircle className="size-5" strokeWidth={1.8} />
          </div>

          <div className="space-y-1.5">
            <h1 className="font-heading text-[20px] leading-[30px] font-semibold text-foreground">
              Liên kết xác thực không hợp lệ
            </h1>
            <p className="text-sm leading-[22px] text-muted-foreground">
              {errorMessage ??
                'Liên kết xác thực email thiếu mã xác nhận hoặc đã hết hạn.'}{' '}
              Nếu cần liên kết mới, vui lòng đăng nhập lại hoặc liên hệ hỗ trợ.
            </p>
          </div>

          <div className="flex w-full flex-col gap-2.5">
            {isAuthenticated ? (
              <>
                <Link
                  to="/settings"
                  className={cn(
                    buttonVariants({ variant: 'default' }),
                    'h-10 w-full',
                  )}
                >
                  Đi tới Cài đặt tài khoản
                </Link>
                <Link
                  to="/home"
                  className={cn(
                    buttonVariants({ variant: 'outline' }),
                    'h-10 w-full',
                  )}
                >
                  Về trang tổng quan
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className={cn(
                    buttonVariants({ variant: 'default' }),
                    'h-10 w-full',
                  )}
                >
                  Quay lại trang đăng nhập
                </Link>
                <Link
                  to="/register"
                  className={cn(
                    buttonVariants({ variant: 'outline' }),
                    'h-10 w-full',
                  )}
                >
                  Đăng ký tài khoản mới
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </AuthRecoveryShell>
  );
}
