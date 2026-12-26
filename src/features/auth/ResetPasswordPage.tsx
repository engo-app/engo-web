import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, CheckCircle2, Lock } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Button, buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { AuthRecoveryShell } from './components/AuthRecoveryShell';
import { PasswordInput } from './components/PasswordInput';
import {
  resetPasswordSchema,
  type ResetPasswordFormValues,
} from './schemas/authSchemas';

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token')?.trim() ?? '';

  const [isMockSubmitting, setIsMockSubmitting] = useState(false);
  const [isResetSuccess, setIsResetSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      newPassword: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async () => {
    setIsMockSubmitting(true);
    await new Promise((resolve) => setTimeout(resolve, 600));
    setIsMockSubmitting(false);
    setIsResetSuccess(true);
    toast.success('Cập nhật mật khẩu thành công (chế độ xem trước UI)');
  };

  return (
    <AuthRecoveryShell backTo="/login" backLabel="Quay lại đăng nhập">
      {!token ? (
        <div className="flex flex-col items-center gap-5 text-center">
          <div className="flex size-11 items-center justify-center rounded-full border border-[#fecaca] bg-[#fef2f2] text-destructive">
            <AlertCircle className="size-5" strokeWidth={1.8} />
          </div>

          <div className="space-y-1.5">
            <h1 className="font-heading text-[20px] leading-[30px] font-semibold text-foreground">
              Liên kết không hợp lệ
            </h1>
            <p className="text-sm leading-[22px] text-muted-foreground">
              Liên kết đặt lại mật khẩu thiếu mã xác thực hoặc đã hết hạn. Vui
              lòng yêu cầu gửi lại liên kết mới.
            </p>
          </div>

          <div className="flex w-full flex-col gap-2.5">
            <Link
              to="/forgot-password"
              className={cn(
                buttonVariants({ variant: 'default' }),
                'h-10 w-full',
              )}
            >
              Yêu cầu liên kết mới
            </Link>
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
      ) : isResetSuccess ? (
        <div className="flex flex-col items-center gap-5 text-center">
          <div className="flex size-11 items-center justify-center rounded-full border border-[#a7f3d0] bg-[#ecfdf5] text-ok">
            <CheckCircle2 className="size-5" strokeWidth={1.8} />
          </div>

          <div className="space-y-1.5">
            <h1 className="font-heading text-[20px] leading-[30px] font-semibold text-foreground">
              Đặt lại mật khẩu thành công!
            </h1>
            <p className="text-sm leading-[22px] text-muted-foreground">
              Mật khẩu mới của bạn đã được cập nhật. Bạn có thể đăng nhập lại
              ngay bây giờ.
            </p>
          </div>

          <Link
            to="/login"
            className={cn(
              buttonVariants({ variant: 'default' }),
              'h-10 w-full',
            )}
          >
            Đăng nhập ngay
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-5">
          <div className="flex size-11 items-center justify-center rounded-full bg-gallery text-foreground">
            <Lock className="size-5" strokeWidth={1.6} />
          </div>

          <div className="space-y-1.5">
            <h1 className="font-heading text-[20px] leading-[30px] font-semibold text-foreground">
              Đặt lại mật khẩu mới
            </h1>
            <p className="text-sm leading-[22px] text-muted-foreground">
              Tạo mật khẩu mới cho tài khoản của bạn. Sau khi đổi, mọi phiên
              đăng nhập cũ sẽ tự động đăng xuất.
            </p>
          </div>

          <form
            onSubmit={(event) => void handleSubmit(onSubmit)(event)}
            className="flex flex-col gap-4"
          >
            <div>
              <label
                htmlFor="reset-new-password"
                className="mb-1.5 block text-[13px] font-medium text-foreground"
              >
                Mật khẩu mới
              </label>
              <PasswordInput
                id="reset-new-password"
                autoComplete="new-password"
                placeholder="••••••••"
                aria-invalid={Boolean(errors.newPassword)}
                {...register('newPassword')}
              />
              {errors.newPassword && (
                <p className="mt-1.5 text-xs text-destructive">
                  {errors.newPassword.message}
                </p>
              )}
            </div>

            <p className="text-xs leading-[18px] text-muted-foreground">
              • Tối thiểu 8 ký tự, nên kết hợp chữ hoa, số và ký tự đặc biệt
            </p>

            <div>
              <label
                htmlFor="reset-confirm-password"
                className="mb-1.5 block text-[13px] font-medium text-foreground"
              >
                Xác nhận mật khẩu mới
              </label>
              <PasswordInput
                id="reset-confirm-password"
                autoComplete="new-password"
                placeholder="••••••••"
                aria-invalid={Boolean(errors.confirmPassword)}
                {...register('confirmPassword')}
              />
              {errors.confirmPassword && (
                <p className="mt-1.5 text-xs text-destructive">
                  {errors.confirmPassword.message}
                </p>
              )}
            </div>

            <Button
              type="submit"
              variant="default"
              disabled={isMockSubmitting}
              className="mt-1 h-10 w-full"
            >
              {isMockSubmitting ? 'Đang cập nhật...' : 'Cập nhật mật khẩu'}
            </Button>
          </form>

          <p className="text-center text-[13px]">
            <Link
              to="/login"
              className="font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Quay lại trang đăng nhập
            </Link>
          </p>
        </div>
      )}
    </AuthRecoveryShell>
  );
}
