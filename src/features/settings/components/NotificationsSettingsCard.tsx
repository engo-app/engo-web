import { cn } from '@/lib/utils';
import type { MockUserSettings } from '../mockSettings';

interface NotificationsSettingsCardProps {
  settings: MockUserSettings;
  onUpdate: (patch: Partial<MockUserSettings>) => void;
}

interface ToggleRowProps {
  label: string;
  checked: boolean;
  onToggle: () => void;
  hasTopBorder?: boolean;
}

function ToggleRow({
  label,
  checked,
  onToggle,
  hasTopBorder = false,
}: ToggleRowProps) {
  return (
    <div
      className={cn(
        'flex items-center justify-between gap-4 py-4',
        hasTopBorder && 'border-t border-border',
      )}
    >
      <span className="text-sm text-foreground">{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={onToggle}
        className={cn(
          'relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors',
          checked ? 'bg-primary' : 'bg-border-strong',
        )}
      >
        <span
          className={cn(
            'inline-block size-5 rounded-full bg-background transition-transform',
            checked ? 'translate-x-[22px]' : 'translate-x-0.5',
          )}
        />
      </button>
    </div>
  );
}

export function NotificationsSettingsCard({
  settings,
  onUpdate,
}: NotificationsSettingsCardProps) {
  return (
    <section
      id="notifications"
      className="scroll-mt-20 rounded-xl border border-border bg-background p-6"
    >
      <h2 className="font-heading text-[20px] leading-[1.3] font-semibold tracking-[-0.02em] text-foreground">
        Thông báo & Nhắc học
      </h2>

      <div className="mt-2">
        <ToggleRow
          label="Nhắc ôn tập SRS qua email lúc 20:00"
          checked={settings.emailSrsReminder}
          onToggle={() =>
            onUpdate({ emailSrsReminder: !settings.emailSrsReminder })
          }
        />
        <ToggleRow
          label="Tổng kết tiến độ vào Chủ nhật"
          checked={settings.weeklySummaryEmail}
          onToggle={() =>
            onUpdate({ weeklySummaryEmail: !settings.weeklySummaryEmail })
          }
          hasTopBorder
        />
      </div>
    </section>
  );
}
