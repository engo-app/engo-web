import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AlertCircle, Check, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button, buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { AuthRecoveryShell } from './components/AuthRecoveryShell';

type VerifyStatus = 'loading' | 'success' | 'error';

export function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token')?.trim() ?? '';

  const [status, setStatus] = useState<VerifyStatus>(
    token ? 'loading' : 'error',
  );

  useEffect(() => {
    if (!token) {
      setStatus('error');
      return;
    }

    setStatus('loading');
    const timer = window.setTimeout(() => {
      setStatus('success');
    }, 600);

    return () => window.clearTimeout(timer);
  }, [token]);

  const handleResendMock = () => {
    toast.success('Đã gửi lại email xác thực (chế độ xem trước UI)');
  };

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
              Địa chỉ email của bạn đã được xác minh. Tài khoản của bạn đã sẵn
              sàng sử dụng trọn vẹn các tính năng trên Engo.
            </p>
          </div>

          <div className="flex w-full flex-col gap-2.5">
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
              Liên kết xác thực email thiếu mã xác nhận hoặc đã hết hạn. Vui
              lòng gửi lại email xác thực mới.
            </p>
          </div>

          <div className="flex w-full flex-col gap-2.5">
            <Button
              type="button"
              variant="default"
              onClick={handleResendMock}
              className="h-10 w-full"
            >
              Gửi lại email xác thực
            </Button>
            <Link
              to="/login"
              className={cn(
                buttonVariants({ variant: 'outline' }),
                'h-10 w-full',
              )}
            >
              Quay lại trang đăng nhập
            </Link>
          </div>
        </div>
      )}
    </AuthRecoveryShell>
  );
}
