import { Volume2 } from 'lucide-react';
import { motion } from 'motion/react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import type { CefrLevel } from '@/features/user/meApi';
import { cn } from '@/lib/utils';
import {
  CEFR_LEVEL_OPTIONS,
  DAILY_GOAL_OPTIONS,
  THEME_OPTIONS,
  TIMEZONE_OPTIONS,
  TTS_VOICE_OPTIONS,
  UI_LANG_OPTIONS,
  type MockUserSettings,
  type TtsVoiceOption,
  type UiLangOption,
  type UiThemeOption,
} from '../mockSettings';

interface LearningAppearanceCardProps {
  settings: MockUserSettings;
  isSaving: boolean;
  onUpdate: (patch: Partial<MockUserSettings>) => void;
  onSave: () => Promise<void>;
}

const SELECT_CLASS =
  'h-10 w-full rounded-lg border border-border bg-background px-3.5 text-sm text-foreground transition-colors outline-none hover:border-border-strong focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50';

export function LearningAppearanceCard({
  settings,
  isSaving,
  onUpdate,
  onSave,
}: LearningAppearanceCardProps) {
  const handlePreviewVoice = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      toast.info('Trình duyệt của bạn chưa hỗ trợ đọc phát âm tự động');
      return;
    }

    const selected = TTS_VOICE_OPTIONS.find(
      (item) => item.value === settings.ttsVoice,
    );
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(
      'Welcome back to Engo. Let us practice English today.',
    );
    utterance.lang = selected?.langCode ?? 'en-US';
    window.speechSynthesis.speak(utterance);
  };

  return (
    <section
      id="learning"
      className="scroll-mt-20 rounded-xl border border-border bg-background p-6"
    >
      <h2 className="font-heading text-[20px] leading-[1.3] font-semibold tracking-[-0.02em] text-foreground">
        Học tập & Giao diện
      </h2>

      <div className="mt-6 space-y-6">
        {/* Giao diện (Segmented Pill trượt) */}
        <div
          id="appearance"
          className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center"
        >
          <div>
            <p className="text-[13px] font-medium tracking-[-0.01em] text-foreground">
              Giao diện
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Chọn chế độ hiển thị cho không gian học tập
            </p>
          </div>

          <div
            role="radiogroup"
            aria-label="Chế độ giao diện"
            className="inline-flex self-start rounded-full bg-track-pill p-1 sm:self-auto"
          >
            {THEME_OPTIONS.map((option) => {
              const isActive = settings.uiTheme === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  role="radio"
                  aria-checked={isActive}
                  onClick={() =>
                    onUpdate({ uiTheme: option.value as UiThemeOption })
                  }
                  className={cn(
                    'relative z-10 cursor-pointer rounded-full px-4 py-1.5 text-[13px] font-medium tracking-[-0.01em] whitespace-nowrap transition-colors',
                    isActive
                      ? 'text-primary-foreground'
                      : 'text-foreground-soft hover:text-foreground',
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId="settings-theme-pill"
                      transition={{
                        type: 'spring',
                        stiffness: 420,
                        damping: 32,
                      }}
                      className="absolute inset-0 -z-10 rounded-full bg-primary"
                    />
                  )}
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Giọng đọc TTS + nút Nghe thử */}
        <div className="border-t border-border pt-5">
          <label
            htmlFor="settings-tts-voice"
            className="mb-1.5 block text-[13px] font-medium tracking-[-0.01em] text-foreground"
          >
            Giọng đọc phát âm (TTS)
          </label>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <select
              id="settings-tts-voice"
              value={settings.ttsVoice}
              onChange={(event) =>
                onUpdate({ ttsVoice: event.target.value as TtsVoiceOption })
              }
              className={SELECT_CLASS}
            >
              {TTS_VOICE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <Button
              type="button"
              variant="outline"
              onClick={handlePreviewVoice}
              className="h-10 shrink-0 px-4"
            >
              <Volume2 className="size-4" strokeWidth={1.6} />
              Nghe thử
            </Button>
          </div>
        </div>

        {/* Trình độ CEFR & Ngôn ngữ giao diện */}
        <div className="grid grid-cols-1 gap-4 border-t border-border pt-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="settings-cefr"
              className="mb-1.5 block text-[13px] font-medium tracking-[-0.01em] text-foreground"
            >
              Trình độ hiện tại (CEFR)
            </label>
            <select
              id="settings-cefr"
              value={settings.cefrLevel}
              onChange={(event) =>
                onUpdate({ cefrLevel: event.target.value as CefrLevel })
              }
              className={SELECT_CLASS}
            >
              {CEFR_LEVEL_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="settings-ui-lang"
              className="mb-1.5 block text-[13px] font-medium tracking-[-0.01em] text-foreground"
            >
              Ngôn ngữ giao diện
            </label>
            <select
              id="settings-ui-lang"
              value={settings.uiLang}
              onChange={(event) =>
                onUpdate({ uiLang: event.target.value as UiLangOption })
              }
              className={SELECT_CLASS}
            >
              {UI_LANG_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Mục tiêu hằng ngày & Múi giờ */}
        <div className="grid grid-cols-1 gap-4 border-t border-border pt-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="settings-daily-goal"
              className="mb-1.5 block text-[13px] font-medium tracking-[-0.01em] text-foreground"
            >
              Mục tiêu hằng ngày
            </label>
            <select
              id="settings-daily-goal"
              value={settings.dailyMinutesGoal}
              onChange={(event) =>
                onUpdate({ dailyMinutesGoal: Number(event.target.value) })
              }
              className={SELECT_CLASS}
            >
              {DAILY_GOAL_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="settings-timezone"
              className="mb-1.5 block text-[13px] font-medium tracking-[-0.01em] text-foreground"
            >
              Múi giờ
            </label>
            <select
              id="settings-timezone"
              value={settings.timezone}
              onChange={(event) => onUpdate({ timezone: event.target.value })}
              className={SELECT_CLASS}
            >
              {TIMEZONE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex justify-end border-t border-border pt-5">
          <Button
            type="button"
            variant="default"
            disabled={isSaving}
            onClick={() => void onSave()}
          >
            {isSaving ? 'Đang lưu...' : 'Lưu tùy chọn'}
          </Button>
        </div>
      </div>
    </section>
  );
}
