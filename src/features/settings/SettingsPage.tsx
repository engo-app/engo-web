import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  useGetMeQuery,
  useUpdateMeMutation,
  useUploadAvatarMutation,
  type CefrLevel,
  type MeUser,
} from '@/features/user/meApi';
import { cn } from '@/lib/utils';
import { getApiErrorMessage } from '@/types/api';
import { LearningAppearanceCard } from './components/LearningAppearanceCard';
import { NotificationsSettingsCard } from './components/NotificationsSettingsCard';
import { ProfileSettingsCard } from './components/ProfileSettingsCard';
import { SecuritySettingsCard } from './components/SecuritySettingsCard';
import { INITIAL_MOCK_SETTINGS, type MockUserSettings } from './mockSettings';
import type { ProfileSettingsValues } from './schemas/settingsSchemas';

const SETTINGS_NAV_ITEMS = [
  { id: 'profile', label: 'Hồ sơ cá nhân', href: '#profile' },
  { id: 'security', label: 'Tài khoản & Bảo mật', href: '#security' },
  { id: 'learning', label: 'Học tập & Giọng đọc', href: '#learning' },
  { id: 'appearance', label: 'Giao diện', href: '#appearance' },
  { id: 'notifications', label: 'Thông báo & Email', href: '#notifications' },
] as const;

type SettingsNavId = (typeof SETTINGS_NAV_ITEMS)[number]['id'];

const VALID_CEFR_LEVELS: readonly CefrLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1'];

function mapMeToSettings(user: MeUser): MockUserSettings {
  const profile = user.profile;
  const rawCefr = profile?.cefrLevel ?? 'B1';
  const cefrLevel = VALID_CEFR_LEVELS.includes(rawCefr as CefrLevel)
    ? (rawCefr as CefrLevel)
    : 'B1';

  return {
    displayName: profile?.displayName ?? user.username,
    username: user.username,
    email: user.email,
    bio: profile?.bio ?? '',
    avatarUrl: profile?.avatarUrl ?? null,
    cefrLevel,
    dailyMinutesGoal: profile?.dailyMinutesGoal ?? 15,
    timezone: profile?.timezone ?? 'Asia/Ho_Chi_Minh',
    uiTheme: profile?.uiTheme ?? 'LIGHT',
    uiLang: profile?.uiLang ?? 'VI',
    ttsVoice: profile?.ttsVoice ?? 'US',
    emailSrsReminder: INITIAL_MOCK_SETTINGS.emailSrsReminder,
    weeklySummaryEmail: INITIAL_MOCK_SETTINGS.weeklySummaryEmail,
  };
}

function SettingsLoadingSkeleton() {
  return (
    <div className="mx-auto w-full max-w-[1360px] px-4 py-8 sm:px-10">
      <div className="h-9 w-56 animate-pulse rounded-lg bg-gallery" />
      <div className="mt-8 grid grid-cols-1 items-start gap-8 lg:grid-cols-[240px_minmax(0,1fr)]">
        <div className="h-48 animate-pulse rounded-xl bg-gallery" />
        <div className="space-y-6">
          <div className="h-72 animate-pulse rounded-xl bg-gallery" />
          <div className="h-72 animate-pulse rounded-xl bg-gallery" />
        </div>
      </div>
    </div>
  );
}

export function SettingsPage() {
  const [activeNavId, setActiveNavId] = useState<SettingsNavId>('profile');
  const { data: meUser, isLoading, isError, refetch } = useGetMeQuery();
  const [updateMe, { isLoading: isUpdatingMe }] = useUpdateMeMutation();
  const [uploadAvatar, { isLoading: isUploadingAvatar }] =
    useUploadAvatarMutation();

  const [settings, setSettings] = useState<MockUserSettings>(
    INITIAL_MOCK_SETTINGS,
  );

  useEffect(() => {
    if (meUser) {
      setSettings(mapMeToSettings(meUser));
    }
  }, [meUser]);

  if (isLoading) {
    return <SettingsLoadingSkeleton />;
  }

  if (isError || !meUser) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-4 text-center">
        <h1 className="font-heading text-xl font-semibold text-foreground">
          Không thể tải thông tin tài khoản
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Vui lòng kiểm tra kết nối mạng hoặc thử tải lại trang.
        </p>
        <Button
          type="button"
          variant="outline"
          onClick={() => void refetch()}
          className="mt-5"
        >
          Thử lại
        </Button>
      </div>
    );
  }

  const handleUpdateSettings = (patch: Partial<MockUserSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  };

  const handleSaveProfile = async (values: ProfileSettingsValues) => {
    try {
      await updateMe({
        displayName: values.displayName,
        bio: values.bio,
      }).unwrap();
      toast.success('Đã lưu thay đổi hồ sơ cá nhân');
    } catch (error: unknown) {
      toast.error(getApiErrorMessage(error, 'Không thể lưu hồ sơ cá nhân'));
    }
  };

  const handleUploadAvatar = async (file: File) => {
    try {
      await uploadAvatar(file).unwrap();
      toast.success('Đã cập nhật ảnh đại diện');
    } catch (error: unknown) {
      toast.error(getApiErrorMessage(error, 'Không thể tải ảnh đại diện lên'));
      throw error;
    }
  };

  const handleSaveLearning = async () => {
    try {
      await updateMe({
        cefrLevel: settings.cefrLevel,
        dailyMinutesGoal: settings.dailyMinutesGoal,
        timezone: settings.timezone,
        uiTheme: settings.uiTheme,
        uiLang: settings.uiLang,
        ttsVoice: settings.ttsVoice,
      }).unwrap();
      toast.success('Đã lưu tùy chọn học tập & giao diện');
    } catch (error: unknown) {
      toast.error(getApiErrorMessage(error, 'Không thể lưu tùy chọn học tập'));
    }
  };

  return (
    <div className="mx-auto w-full max-w-[1360px] px-4 py-8 sm:px-10">
      <h1 className="font-heading text-[26px] leading-[1.18] font-semibold tracking-[-0.03em] text-foreground sm:text-[32px]">
        Cài đặt tài khoản
      </h1>

      <div className="mt-8 grid grid-cols-1 items-start gap-8 lg:grid-cols-[240px_minmax(0,1fr)]">
        {/* Cột trái: Sidebar 5 mục cài đặt */}
        <aside className="lg:sticky lg:top-[88px]">
          <nav
            aria-label="Danh mục cài đặt"
            className="flex gap-1.5 overflow-x-auto pb-1 lg:flex-col lg:gap-1 lg:pb-0"
          >
            {SETTINGS_NAV_ITEMS.map((item) => {
              const isActive = activeNavId === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={() => setActiveNavId(item.id)}
                  className={cn(
                    'rounded-lg px-3 py-2 text-[13px] tracking-[-0.01em] whitespace-nowrap transition-colors',
                    isActive
                      ? 'bg-track-pill font-semibold text-foreground'
                      : 'font-medium text-foreground-soft hover:bg-muted hover:text-foreground',
                  )}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>
        </aside>

        {/* Cột phải: 4 thẻ cài đặt */}
        <div className="flex flex-col gap-6">
          <ProfileSettingsCard
            initialValues={{
              displayName: settings.displayName,
              username: settings.username,
              bio: settings.bio,
            }}
            initialAvatarUrl={settings.avatarUrl}
            isSaving={isUpdatingMe}
            isUploadingAvatar={isUploadingAvatar}
            onSaveProfile={handleSaveProfile}
            onUploadAvatar={handleUploadAvatar}
          />

          <LearningAppearanceCard
            settings={settings}
            isSaving={isUpdatingMe}
            onUpdate={handleUpdateSettings}
            onSave={handleSaveLearning}
          />

          <SecuritySettingsCard />

          <NotificationsSettingsCard
            settings={settings}
            onUpdate={handleUpdateSettings}
          />
        </div>
      </div>
    </div>
  );
}
