import { useState } from 'react';
import { cn } from '@/lib/utils';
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

export function SettingsPage() {
  const [activeNavId, setActiveNavId] = useState<SettingsNavId>('profile');
  const [settings, setSettings] = useState<MockUserSettings>(
    INITIAL_MOCK_SETTINGS,
  );

  const handleUpdateSettings = (patch: Partial<MockUserSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  };

  const handleSaveProfile = (
    values: ProfileSettingsValues,
    avatarPreviewUrl: string | null,
  ) => {
    setSettings((prev) => ({
      ...prev,
      displayName: values.displayName,
      username: values.username,
      bio: values.bio,
      avatarUrl: avatarPreviewUrl,
    }));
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
            onSaveProfile={handleSaveProfile}
          />

          <LearningAppearanceCard
            settings={settings}
            onUpdate={handleUpdateSettings}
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
