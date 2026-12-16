import { useState, type ComponentProps } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

type PasswordInputProps = Omit<ComponentProps<'input'>, 'type'>;

export function PasswordInput({ className, ...props }: PasswordInputProps) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="relative">
      <Input
        type={showPassword ? 'text' : 'password'}
        className={cn(
          'h-11 rounded-full border-border bg-background pr-11 pl-3.5 text-sm placeholder:text-faint',
          className,
        )}
        {...props}
      />
      <button
        type="button"
        aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
        aria-pressed={showPassword}
        onClick={() => setShowPassword((prev) => !prev)}
        className="absolute top-1/2 right-3 inline-flex size-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
      >
        {showPassword ? (
          <EyeOff className="size-4" strokeWidth={1.7} />
        ) : (
          <Eye className="size-4" strokeWidth={1.7} />
        )}
      </button>
    </div>
  );
}
