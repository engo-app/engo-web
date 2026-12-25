import type { CefrLevel } from '@/features/user/meApi';

export type UiThemeOption = 'LIGHT' | 'DARK' | 'SYSTEM';
export type UiLangOption = 'VI' | 'EN';
export type TtsVoiceOption = 'US' | 'UK';

export interface MockUserSettings {
  displayName: string;
  username: string;
  email: string;
  bio: string;
  avatarUrl: string | null;
  cefrLevel: CefrLevel;
  dailyMinutesGoal: number;
  timezone: string;
  uiTheme: UiThemeOption;
  uiLang: UiLangOption;
  ttsVoice: TtsVoiceOption;
  emailSrsReminder: boolean;
  weeklySummaryEmail: boolean;
}

export const INITIAL_MOCK_SETTINGS: MockUserSettings = {
  displayName: 'Minh Nguyễn',
  username: 'minh',
  email: 'minh@engo.app',
  bio: 'Học 15 phút tiếng Anh mỗi ngày để giao tiếp tự tin trong công việc.',
  avatarUrl: null,
  cefrLevel: 'B1',
  dailyMinutesGoal: 20,
  timezone: 'Asia/Ho_Chi_Minh',
  uiTheme: 'LIGHT',
  uiLang: 'VI',
  ttsVoice: 'US',
  emailSrsReminder: true,
  weeklySummaryEmail: true,
};

export const THEME_OPTIONS: ReadonlyArray<{
  value: UiThemeOption;
  label: string;
}> = [
  { value: 'LIGHT', label: 'Sáng' },
  { value: 'DARK', label: 'Tối' },
  { value: 'SYSTEM', label: 'Hệ thống' },
];

export const TTS_VOICE_OPTIONS: ReadonlyArray<{
  value: TtsVoiceOption;
  label: string;
  langCode: string;
}> = [
  { value: 'US', label: 'Tiếng Anh — Mỹ (US)', langCode: 'en-US' },
  { value: 'UK', label: 'Tiếng Anh — Anh (UK)', langCode: 'en-GB' },
];

export const CEFR_LEVEL_OPTIONS: ReadonlyArray<{
  value: CefrLevel;
  label: string;
}> = [
  { value: 'A1', label: 'A1 — Mới bắt đầu' },
  { value: 'A2', label: 'A2 — Sơ cấp' },
  { value: 'B1', label: 'B1 — Trung cấp' },
  { value: 'B2', label: 'B2 — Trung cao cấp' },
  { value: 'C1', label: 'C1 — Cao cấp' },
];

export const UI_LANG_OPTIONS: ReadonlyArray<{
  value: UiLangOption;
  label: string;
}> = [
  { value: 'VI', label: 'Tiếng Việt' },
  { value: 'EN', label: 'English' },
];

export const DAILY_GOAL_OPTIONS: ReadonlyArray<{
  value: number;
  label: string;
}> = [
  { value: 10, label: '10 phút / ngày' },
  { value: 15, label: '15 phút / ngày' },
  { value: 20, label: '20 phút / ngày' },
  { value: 30, label: '30 phút / ngày' },
  { value: 45, label: '45 phút / ngày' },
];

export const TIMEZONE_OPTIONS: ReadonlyArray<{
  value: string;
  label: string;
}> = [
  { value: 'Asia/Ho_Chi_Minh', label: 'Asia/Ho_Chi_Minh (GMT+7)' },
  { value: 'Asia/Tokyo', label: 'Asia/Tokyo (GMT+9)' },
  { value: 'Europe/London', label: 'Europe/London (GMT+0)' },
  { value: 'America/New_York', label: 'America/New_York (GMT-5)' },
];
