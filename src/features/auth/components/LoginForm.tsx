import { useForm } from 'react-hook-form';
import { useLocation, useNavigate } from 'react-router-dom';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useLoginMutation } from '@/features/auth/authApi';
import {
  loginSchema,
  type LoginFormValues,
} from '@/features/auth/schemas/authSchemas';
import { getApiErrorMessage } from '@/types/api';
import { PasswordInput } from './PasswordInput';

function getFromPathname(state: unknown): string | null {
  if (typeof state !== 'object' || state === null || !('from' in state)) {
    return null;
  }
  const from = (state as { from?: unknown }).from;
  if (
    typeof from === 'object' &&
    from !== null &&
    'pathname' in from &&
    typeof (from as { pathname?: unknown }).pathname === 'string'
  ) {
    return (from as { pathname: string }).pathname;
  }
  return null;
}

export function LoginForm() {
  const navigate = useNavigate();
  const location = useLocation();
  const [login, { isLoading }] = useLoginMutation();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = async (values: LoginFormValues) => {
    try {
      const data = await login(values).unwrap();
      toast.success('Đăng nhập thành công');

      if (!data.user.onboardingCompleted) {
        void navigate('/onboarding', { replace: true });
        return;
      }

      const fromPath = getFromPathname(location.state);
      void navigate(fromPath || '/home', { replace: true });
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <div>
        <label
          htmlFor="login-email"
          className="mb-1.5 block text-[13px] font-medium tracking-[-0.01em] text-foreground"
        >
          Email
        </label>
        <Input
          id="login-email"
          type="email"
          autoComplete="email"
          placeholder="minh@example.com"
          disabled={isLoading}
          aria-invalid={Boolean(errors.email)}
          className="h-11 rounded-full border-border bg-background px-3.5 text-sm placeholder:text-faint"
          {...register('email')}
        />
        {errors.email && (
          <p role="alert" className="mt-1.5 text-xs text-destructive">
            {errors.email.message}
          </p>
        )}
      </div>

      <div>
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <label
            htmlFor="login-password"
            className="text-[13px] font-medium tracking-[-0.01em] text-foreground"
          >
            Mật khẩu
          </label>
          <button
            type="button"
            onClick={() =>
              toast.info('Tính năng Quên mật khẩu đang được phát triển')
            }
            className="cursor-pointer text-xs text-muted-foreground transition-colors hover:text-foreground"
          >
            Quên mật khẩu?
          </button>
        </div>
        <PasswordInput
          id="login-password"
          autoComplete="current-password"
          placeholder="••••••••"
          disabled={isLoading}
          aria-invalid={Boolean(errors.password)}
          {...register('password')}
        />
        {errors.password && (
          <p role="alert" className="mt-1.5 text-xs text-destructive">
            {errors.password.message}
          </p>
        )}
      </div>

      <Button
        type="submit"
        size="lg"
        disabled={isLoading}
        className="mt-2 h-10 w-full cursor-pointer"
      >
        {isLoading ? (
          <>
            <Loader2 className="size-4 animate-spin" />
            Đang đăng nhập...
          </>
        ) : (
          'Đăng nhập'
        )}
      </Button>
    </form>
  );
}
