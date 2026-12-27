import { useState } from 'react';
import { Link } from 'react-router-dom';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2, Mail } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Button, buttonVariants } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { getApiErrorMessage } from '@/types/api';
import { useForgotPasswordMutation } from './authApi';
import { AuthRecoveryShell } from './components/AuthRecoveryShell';
import {
  forgotPasswordSchema,
  type ForgotPasswordFormValues,
} from './schemas/authSchemas';

export function ForgotPasswordPage() {
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);
  const [forgotPassword, { isLoading }] = useForgotPasswordMutation();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: '',
    },
  });

  const onSubmit = async (values: ForgotPasswordFormValues) => {
    try {
      const response = await forgotPassword({ email: values.email }).unwrap();
      setSubmittedEmail(values.email);
      toast.success(response.message || 'Đã gửi hướng dẫn đặt lại mật khẩu');
    } catch (error: unknown) {
      toast.error(
        getApiErrorMessage(error, 'Không thể gửi yêu cầu đặt lại mật khẩu'),
      );
    }
  };

  return (
    <AuthRecoveryShell backTo="/login" backLabel="Quay lại đăng nhập">
      {submittedEmail ? (
        <div className="flex flex-col items-center gap-5 text-center">
          <div className="flex size-11 items-center justify-center rounded-full border border-[#a7f3d0] bg-[#ecfdf5] text-ok">
            <CheckCircle2 className="size-5" strokeWidth={1.8} />
          </div>

          <div className="space-y-1.5">
            <h1 className="font-heading text-[20px] leading-[30px] font-semibold text-foreground">
              Đã gửi hướng dẫn đặt lại!
            </h1>
            <p className="text-sm leading-[22px] text-muted-foreground">
              Nếu email{' '}
              <span className="font-medium text-foreground">
                {submittedEmail}
              </span>{' '}
              tồn tại trên Engo, chúng tôi đã gửi liên kết đặt lại mật khẩu có
              hiệu lực trong 30 phút.
            </p>
          </div>

          <div className="flex w-full flex-col gap-2.5">
            <Link
              to="/login"
              className={cn(
                buttonVariants({ variant: 'default' }),
                'h-10 w-full',
              )}
            >
              Quay lại trang đăng nhập
            </Link>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setSubmittedEmail(null);
                reset();
              }}
              className="h-10 w-full"
            >
              Thử lại với email khác
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-5">
          <div className="flex size-11 items-center justify-center rounded-full bg-gallery text-foreground">
            <Mail className="size-5" strokeWidth={1.6} />
          </div>

          <div className="space-y-1.5">
            <h1 className="font-heading text-[20px] leading-[30px] font-semibold text-foreground">
              Quên mật khẩu?
            </h1>
            <p className="text-sm leading-[22px] text-muted-foreground">
              Nhập email bạn đã dùng đăng ký Engo. Chúng tôi sẽ gửi liên kết đặt
              lại mật khẩu có hiệu lực trong 30 phút.
            </p>
          </div>

          <form
            onSubmit={(event) => void handleSubmit(onSubmit)(event)}
            className="flex flex-col gap-5"
          >
            <div>
              <label
                htmlFor="forgot-email"
                className="mb-1.5 block text-[13px] font-medium text-foreground"
              >
                Email
              </label>
              <Input
                id="forgot-email"
                type="email"
                autoComplete="email"
                placeholder="minh@example.com"
                disabled={isLoading}
                aria-invalid={Boolean(errors.email)}
                className="h-11 rounded-full border-border bg-background px-3.5 text-sm placeholder:text-faint"
                {...register('email')}
              />
              {errors.email && (
                <p className="mt-1.5 text-xs text-destructive">
                  {errors.email.message}
                </p>
              )}
            </div>

            <Button
              type="submit"
              variant="default"
              disabled={isLoading}
              className="h-10 w-full"
            >
              {isLoading ? 'Đang gửi...' : 'Gửi liên kết đặt lại'}
            </Button>
          </form>

          <div className="rounded-[10px] border border-border bg-canvas px-3 py-2.5 text-xs leading-[18px] text-muted-foreground">
            Liên kết đặt lại chỉ dùng được 1 lần. Kiểm tra cả hộp thư Spam nếu
            chưa thấy email sau 1–2 phút.
          </div>

          <p className="text-center text-[13px] text-muted-foreground">
            Nhớ ra mật khẩu?{' '}
            <Link
              to="/login"
              className="font-medium text-foreground transition-colors hover:underline"
            >
              Đăng nhập
            </Link>
          </p>
        </div>
      )}
    </AuthRecoveryShell>
  );
}
