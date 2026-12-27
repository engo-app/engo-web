import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, Lock } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Button, buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { getApiErrorMessage } from '@/types/api';
import { useResetPasswordMutation } from './authApi';
import { AuthRecoveryShell } from './components/AuthRecoveryShell';
import { PasswordInput } from './components/PasswordInput';
import {
  resetPasswordSchema,
  type ResetPasswordFormValues,
} from './schemas/authSchemas';

function getErrorStatus(error: unknown): number | undefined {
  if (
    typeof error === 'object' &&
    error !== null &&
    'status' in error &&
    typeof (error as { status?: unknown }).status === 'number'
  ) {
    return (error as { status: number }).status;
  }
  return undefined;
}

export function ResetPasswordPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token')?.trim() ?? '';

  const [tokenErrorMessage, setTokenErrorMessage] = useState<string | null>(
    null,
  );
  const [resetPassword, { isLoading }] = useResetPasswordMutation();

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

  const onSubmit = async (values: ResetPasswordFormValues) => {
    try {
      const response = await resetPassword({
        token,
        newPassword: values.newPassword,
      }).unwrap();
      toast.success(
        response.message ||
          'Đặt lại mật khẩu thành công. Vui lòng đăng nhập lại.',
      );
      void navigate('/login', { replace: true });
    } catch (error: unknown) {
      const message = getApiErrorMessage(
        error,
        'Liên kết đặt lại mật khẩu không hợp lệ hoặc đã hết hạn.',
      );
      toast.error(message);

      const status = getErrorStatus(error);
      if (status === 400 || status === 401 || status === 404) {
        setTokenErrorMessage(message);
      }
    }
  };

  const hasInvalidToken = !token || Boolean(tokenErrorMessage);

  return (
    <AuthRecoveryShell backTo="/login" backLabel="Quay lại đăng nhập">
      {hasInvalidToken ? (
        <div className="flex flex-col items-center gap-5 text-center">
          <div className="flex size-11 items-center justify-center rounded-full border border-[#fecaca] bg-[#fef2f2] text-destructive">
            <AlertCircle className="size-5" strokeWidth={1.8} />
          </div>

          <div className="space-y-1.5">
            <h1 className="font-heading text-[20px] leading-[30px] font-semibold text-foreground">
              Liên kết không hợp lệ
            </h1>
            <p className="text-sm leading-[22px] text-muted-foreground">
              {tokenErrorMessage ??
                'Liên kết đặt lại mật khẩu thiếu mã xác thực hoặc đã hết hạn. Vui lòng yêu cầu gửi lại liên kết mới.'}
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
                disabled={isLoading}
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
                disabled={isLoading}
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
              disabled={isLoading}
              className="mt-1 h-10 w-full"
            >
              {isLoading ? 'Đang cập nhật...' : 'Cập nhật mật khẩu'}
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
