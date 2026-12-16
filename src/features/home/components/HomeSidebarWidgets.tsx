import { type FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Check } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

export interface WeeklyDayStatus {
  label: string;
  state: 'done' | 'today' | 'upcoming';
}

export interface RecentNoteItem {
  id: string;
  title: string;
  updatedLabel: string;
}

interface HomeSidebarWidgetsProps {
  aiRemainingQuota: number;
  aiDailyLimit: number;
  weeklyDays: WeeklyDayStatus[];
  recentNotes: RecentNoteItem[];
}

export function HomeSidebarWidgets({
  aiRemainingQuota,
  aiDailyLimit,
  weeklyDays,
  recentNotes,
}: HomeSidebarWidgetsProps) {
  const navigate = useNavigate();
  const [topic, setTopic] = useState('');

  const completedDaysCount = weeklyDays.filter(
    (day) => day.state === 'done',
  ).length;

  const handleQuickAiSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = topic.trim();
    if (!trimmed) {
      toast.info('Hãy nhập chủ đề tiếng Anh bạn muốn AI tạo bộ thẻ');
      return;
    }
    void navigate(`/ai/generate?topic=${encodeURIComponent(trimmed)}`);
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Khối 1: Tạo bộ thẻ bằng AI */}
      <section className="rounded-xl border border-border bg-background p-5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-foreground">
            Tạo bộ thẻ bằng AI
          </h2>
          <span className="text-xs text-muted-foreground tabular-nums">
            {aiRemainingQuota}/{aiDailyLimit} lượt hôm nay
          </span>
        </div>

        <p className="mt-1.5 text-[13px] leading-[1.6] text-foreground-soft">
          Nhập chủ đề hoặc dán danh sách từ tiếng Anh, AI tự soạn nghĩa, phiên
          âm và ví dụ.
        </p>

        <form
          onSubmit={handleQuickAiSubmit}
          className="mt-3.5 flex items-center gap-2"
        >
          <Input
            value={topic}
            onChange={(event) => setTopic(event.target.value)}
            placeholder="Từ vựng về động vật, trình độ A2"
            aria-label="Chủ đề tạo bộ thẻ bằng AI"
            className="h-10 rounded-lg border-border bg-background px-3 text-[13px]"
          />
          <Button type="submit" variant="default" className="h-10 px-4">
            Tạo
          </Button>
        </form>
      </section>

      {/* Khối 2: Nhịp học tuần này & Sổ ghi chú gần đây */}
      <section className="rounded-xl border border-border bg-background p-5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-foreground">
            Nhịp học tuần này
          </h2>
          <span className="text-xs text-muted-foreground tabular-nums">
            {completedDaysCount} / 7 ngày
          </span>
        </div>

        <div className="mt-4 grid grid-cols-7 gap-2">
          {weeklyDays.map((day) => (
            <div key={day.label} className="flex flex-col items-center gap-1.5">
              <div
                className={cn(
                  'flex size-8 items-center justify-center rounded-full',
                  day.state === 'done' && 'bg-primary text-primary-foreground',
                  day.state === 'today' && 'bg-brand',
                  day.state === 'upcoming' &&
                    'border border-border bg-background',
                )}
              >
                {day.state === 'done' && (
                  <Check className="size-3.5" strokeWidth={2.2} />
                )}
                {day.state === 'today' && (
                  <span className="size-2 rounded-full bg-white" />
                )}
              </div>
              <span
                className={cn(
                  'text-xs',
                  day.state === 'today'
                    ? 'font-semibold text-foreground'
                    : 'text-muted-foreground',
                )}
              >
                {day.label}
              </span>
            </div>
          ))}
        </div>

        <div className="mt-4 border-t border-border pt-4">
          <h3 className="text-[13px] font-medium tracking-[-0.01em] text-foreground-soft">
            Sổ ghi chú gần đây
          </h3>

          {recentNotes.length === 0 ? (
            <p className="mt-2.5 text-xs leading-[1.6] text-muted-foreground">
              Chưa có ghi chú nào. Ghi chú bạn viết cạnh bài học sẽ hiện tại{' '}
              <Link
                to="/notes"
                className="font-medium text-foreground underline underline-offset-4"
              >
                Sổ ghi chú
              </Link>
              .
            </p>
          ) : (
            <div className="mt-3 flex flex-col gap-2.5">
              {recentNotes.map((note) => (
                <Link
                  key={note.id}
                  to={`/notes?id=${note.id}`}
                  className="flex items-center justify-between gap-3 text-[13px] transition-colors hover:text-brand"
                >
                  <span className="truncate font-medium text-foreground">
                    {note.title}
                  </span>
                  <span className="shrink-0 text-xs text-muted-foreground">
                    {note.updatedLabel}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
