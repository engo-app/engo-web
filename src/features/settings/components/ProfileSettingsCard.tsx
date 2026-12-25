import { type ChangeEvent, useEffect, useRef, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Trash2, Upload } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  profileSettingsSchema,
  type ProfileSettingsValues,
} from '../schemas/settingsSchemas';

const MAX_AVATAR_BYTES = 2 * 1024 * 1024; // 2MB

interface ProfileSettingsCardProps {
  initialValues: ProfileSettingsValues;
  initialAvatarUrl: string | null;
  onSaveProfile: (
    values: ProfileSettingsValues,
    avatarPreviewUrl: string | null,
  ) => void;
}

export function ProfileSettingsCard({
  initialValues,
  initialAvatarUrl,
  onSaveProfile,
}: ProfileSettingsCardProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [avatarPreviewUrl, setAvatarPreviewUrl] = useState<string | null>(
    initialAvatarUrl,
  );
  const [objectUrl, setObjectUrl] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ProfileSettingsValues>({
    resolver: zodResolver(profileSettingsSchema),
    defaultValues: initialValues,
  });

  const displayNameValue = watch('displayName');
  const bioValue = watch('bio');
  const avatarLetter = (displayNameValue.trim() || 'E').charAt(0).toUpperCase();

  useEffect(() => {
    return () => {
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [objectUrl]);

  const handleAvatarChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Vui lòng chọn tệp hình ảnh (PNG, JPG hoặc WebP)');
      return;
    }

    if (file.size > MAX_AVATAR_BYTES) {
      toast.error('Ảnh đại diện phải nhỏ hơn 2MB');
      return;
    }

    const nextUrl = URL.createObjectURL(file);
    if (objectUrl) {
      URL.revokeObjectURL(objectUrl);
    }
    setObjectUrl(nextUrl);
    setAvatarPreviewUrl(nextUrl);
    toast.success('Đã chọn ảnh đại diện xem trước');
  };

  const handleRemoveAvatar = () => {
    if (objectUrl) {
      URL.revokeObjectURL(objectUrl);
      setObjectUrl(null);
    }
    setAvatarPreviewUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const onSubmit = (values: ProfileSettingsValues) => {
    onSaveProfile(values, avatarPreviewUrl);
    toast.success('Đã lưu thay đổi hồ sơ cá nhân');
  };

  return (
    <section
      id="profile"
      className="scroll-mt-20 rounded-xl border border-border bg-background p-6"
    >
      <h2 className="font-heading text-[20px] leading-[1.3] font-semibold tracking-[-0.02em] text-foreground">
        Hồ sơ cá nhân
      </h2>

      {/* Khung chọn & xem trước ảnh đại diện */}
      <div className="mt-6 flex flex-wrap items-center gap-4">
        <div className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary font-heading text-[20px] font-semibold text-primary-foreground">
          {avatarPreviewUrl ? (
            <img
              src={avatarPreviewUrl}
              alt={displayNameValue || 'Ảnh đại diện'}
              className="size-full object-cover"
            />
          ) : (
            avatarLetter
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handleAvatarChange}
            className="hidden"
          />
          <Button
            type="button"
            variant="outline"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload className="size-3.5" strokeWidth={1.7} />
            Tải ảnh lên
          </Button>
          {avatarPreviewUrl && (
            <Button
              type="button"
              variant="ghost"
              onClick={handleRemoveAvatar}
              className="text-muted-foreground hover:text-destructive"
            >
              <Trash2 className="size-3.5" strokeWidth={1.7} />
              Xóa ảnh
            </Button>
          )}
        </div>
        <p className="w-full text-xs text-muted-foreground sm:w-auto">
          PNG, JPG hoặc WebP · tối đa 2MB
        </p>
      </div>

      {/* Form thông tin cơ bản */}
      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="settings-display-name"
              className="mb-1.5 block text-[13px] font-medium tracking-[-0.01em] text-foreground"
            >
              Tên hiển thị
            </label>
            <Input
              id="settings-display-name"
              placeholder="Ví dụ: Minh Nguyễn"
              aria-invalid={Boolean(errors.displayName)}
              className="h-10 rounded-lg border-border bg-background px-3.5 text-sm"
              {...register('displayName')}
            />
            {errors.displayName && (
              <p className="mt-1.5 text-xs text-destructive">
                {errors.displayName.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="settings-username"
              className="mb-1.5 block text-[13px] font-medium tracking-[-0.01em] text-foreground"
            >
              Username
            </label>
            <Input
              id="settings-username"
              placeholder="minh_nguyen"
              aria-invalid={Boolean(errors.username)}
              className="h-10 rounded-lg border-border bg-background px-3.5 text-sm"
              {...register('username')}
            />
            {errors.username && (
              <p className="mt-1.5 text-xs text-destructive">
                {errors.username.message}
              </p>
            )}
          </div>
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <label
              htmlFor="settings-bio"
              className="block text-[13px] font-medium tracking-[-0.01em] text-foreground"
            >
              Giới thiệu ngắn
            </label>
            <span className="text-xs text-muted-foreground tabular-nums">
              {bioValue.length} / 200
            </span>
          </div>
          <textarea
            id="settings-bio"
            rows={3}
            placeholder="Chia sẻ đôi nét về mục tiêu học tiếng Anh của bạn..."
            aria-invalid={Boolean(errors.bio)}
            className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive"
            {...register('bio')}
          />
          {errors.bio && (
            <p className="mt-1.5 text-xs text-destructive">
              {errors.bio.message}
            </p>
          )}
        </div>

        <div className="flex justify-end border-t border-border pt-5">
          <Button type="submit" variant="default" disabled={isSubmitting}>
            Lưu thay đổi
          </Button>
        </div>
      </form>
    </section>
  );
}
