import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, LogOut } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  useChangePasswordMutation,
  useLogoutMutation,
} from '@/features/auth/authApi';
import { getApiErrorMessage } from '@/types/api';
import {
  changePasswordSchema,
  type ChangePasswordValues,
} from '../schemas/settingsSchemas';

interface PasswordFieldProps {
  id: string;
  label: string;
  placeholder: string;
  error?: string;
  registration: ReturnType<
    ReturnType<typeof useForm<ChangePasswordValues>>['register']
  >;
}

function PasswordField({
  id,
  label,
  placeholder,
  error,
  registration,
}: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div>
      <label
        htmlFor={id}
        className="mb-1.5 block text-[13px] font-medium tracking-[-0.01em] text-foreground"
      >
        {label}
      </label>
      <div className="relative">
        <Input
          id={id}
          type={visible ? 'text' : 'password'}
          placeholder={placeholder}
          aria-invalid={Boolean(error)}
          className="h-10 rounded-lg border-border bg-background pr-10 pl-3.5 text-sm"
          {...registration}
        />
        <button
          type="button"
          aria-label={visible ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
          onClick={() => setVisible((prev) => !prev)}
          className="absolute top-1/2 right-2.5 inline-flex size-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          {visible ? (
            <EyeOff className="size-4" strokeWidth={1.6} />
          ) : (
            <Eye className="size-4" strokeWidth={1.6} />
          )}
        </button>
      </div>
      {error && <p className="mt-1.5 text-xs text-destructive">{error}</p>}
    </div>
  );
}

export function SecuritySettingsCard() {
  const navigate = useNavigate();
  const [logout, { isLoading: isLoggingOut }] = useLogoutMutation();
  const [changePassword, { isLoading: isChangingPassword }] =
    useChangePasswordMutation();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ChangePasswordValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (values: ChangePasswordValues) => {
    try {
      const res = await changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      }).unwrap();
      toast.success(
        res.message || 'Đổi mật khẩu thành công. Vui lòng đăng nhập lại.',
      );
      reset();
      void navigate('/login', { replace: true });
    } catch (error: unknown) {
      toast.error(getApiErrorMessage(error, 'Không thể đổi mật khẩu'));
    }
  };

  const handleLogout = async () => {
    try {
      await logout().unwrap();
      toast.success('Đã đăng xuất khỏi tài khoản');
    } catch {
      toast.info('Phiên đăng nhập đã kết thúc');
    } finally {
      void navigate('/login', { replace: true });
    }
  };

  return (
    <section
      id="security"
      className="scroll-mt-20 rounded-xl border border-border bg-background p-6"
    >
      <h2 className="font-heading text-[20px] leading-[1.3] font-semibold tracking-[-0.02em] text-foreground">
        Tài khoản & Bảo mật
      </h2>

      <form
        onSubmit={(event) => void handleSubmit(onSubmit)(event)}
        className="mt-6 space-y-4"
      >
        <PasswordField
          id="settings-current-password"
          label="Mật khẩu hiện tại"
          placeholder="Nhập mật khẩu hiện tại"
          error={errors.currentPassword?.message}
          registration={register('currentPassword')}
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <PasswordField
            id="settings-new-password"
            label="Mật khẩu mới"
            placeholder="Tối thiểu 8 ký tự"
            error={errors.newPassword?.message}
            registration={register('newPassword')}
          />
          <PasswordField
            id="settings-confirm-password"
            label="Xác nhận mật khẩu mới"
            placeholder="Nhập lại mật khẩu mới"
            error={errors.confirmPassword?.message}
            registration={register('confirmPassword')}
          />
        </div>

        <div className="flex justify-end pt-2">
          <Button
            type="submit"
            variant="default"
            disabled={isSubmitting || isChangingPassword}
          >
            {isChangingPassword ? 'Đang cập nhật...' : 'Đổi mật khẩu'}
          </Button>
        </div>
      </form>

      {/* Đăng xuất phiên hiện tại */}
      <div className="mt-6 flex flex-col justify-between gap-3 border-t border-border pt-5 sm:flex-row sm:items-center">
        <div>
          <p className="text-[13px] font-medium tracking-[-0.01em] text-foreground">
            Đăng xuất khỏi thiết bị này
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Kết thúc phiên học hiện tại và xóa bộ nhớ tạm trên trình duyệt.
          </p>
        </div>
        <Button
          type="button"
          variant="destructive"
          disabled={isLoggingOut}
          onClick={() => void handleLogout()}
          className="self-start sm:self-auto"
        >
          <LogOut className="size-3.5" strokeWidth={1.7} />
          {isLoggingOut ? 'Đang đăng xuất...' : 'Đăng xuất'}
        </Button>
      </div>
    </section>
  );
}
