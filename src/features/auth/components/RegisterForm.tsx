import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useRegisterMutation } from '@/features/auth/authApi';
import {
  registerSchema,
  type RegisterFormValues,
} from '@/features/auth/schemas/authSchemas';
import { getApiErrorMessage } from '@/types/api';
import { PasswordInput } from './PasswordInput';

export function RegisterForm() {
  const navigate = useNavigate();
  const [registerAccount, { isLoading }] = useRegisterMutation();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      displayName: '',
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (values: RegisterFormValues) => {
    try {
      const { displayName, username, email, password } = values;
      const data = await registerAccount({
        displayName,
        username,
        email,
        password,
      }).unwrap();

      toast.success('Tạo tài khoản thành công');
      void navigate(data.user.onboardingCompleted ? '/home' : '/onboarding', {
        replace: true,
      });
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <div>
        <label
          htmlFor="register-displayName"
          className="mb-1.5 block text-[13px] font-medium tracking-[-0.01em] text-foreground"
        >
          Tên hiển thị
        </label>
        <Input
          id="register-displayName"
          type="text"
          autoComplete="name"
          placeholder="Ví dụ: Nguyễn Văn An"
          disabled={isLoading}
          aria-invalid={Boolean(errors.displayName)}
          className="h-11 rounded-full border-border bg-background px-3.5 text-sm placeholder:text-faint"
          {...register('displayName')}
        />
        {errors.displayName && (
          <p role="alert" className="mt-1.5 text-xs text-destructive">
            {errors.displayName.message}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="register-username"
          className="mb-1.5 block text-[13px] font-medium tracking-[-0.01em] text-foreground"
        >
          Username
        </label>
        <Input
          id="register-username"
          type="text"
          autoComplete="username"
          placeholder="an_nguyen"
          disabled={isLoading}
          aria-invalid={Boolean(errors.username)}
          className="h-11 rounded-full border-border bg-background px-3.5 text-sm placeholder:text-faint"
          {...register('username')}
        />
        {errors.username && (
          <p role="alert" className="mt-1.5 text-xs text-destructive">
            {errors.username.message}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="register-email"
          className="mb-1.5 block text-[13px] font-medium tracking-[-0.01em] text-foreground"
        >
          Email
        </label>
        <Input
          id="register-email"
          type="email"
          autoComplete="email"
          placeholder="an@gmail.com"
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
        <label
          htmlFor="register-password"
          className="mb-1.5 block text-[13px] font-medium tracking-[-0.01em] text-foreground"
        >
          Mật khẩu
        </label>
        <PasswordInput
          id="register-password"
          autoComplete="new-password"
          placeholder="Tối thiểu 8 ký tự"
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

      <div>
        <label
          htmlFor="register-confirmPassword"
          className="mb-1.5 block text-[13px] font-medium tracking-[-0.01em] text-foreground"
        >
          Xác nhận mật khẩu
        </label>
        <PasswordInput
          id="register-confirmPassword"
          autoComplete="new-password"
          placeholder="Nhập lại mật khẩu"
          disabled={isLoading}
          aria-invalid={Boolean(errors.confirmPassword)}
          {...register('confirmPassword')}
        />
        {errors.confirmPassword && (
          <p role="alert" className="mt-1.5 text-xs text-destructive">
            {errors.confirmPassword.message}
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
            Đang tạo tài khoản...
          </>
        ) : (
          'Tạo tài khoản'
        )}
      </Button>
    </form>
  );
}
