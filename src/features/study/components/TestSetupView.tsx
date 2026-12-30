import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  ClipboardCheck,
  Clock,
  Play,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { cn } from '@/lib/utils';
import {
  buildTestCountPresets,
  TEST_QUESTION_TYPE_LABELS,
  type TestConfig,
  type TestQuestionType,
} from '../utils/testEngine';

interface TestSetupViewProps {
  setId: string;
  setTitle: string;
  totalCards: number;
  initialConfig?: TestConfig;
  onStart: (config: TestConfig) => void;
}

const ALL_TYPES: readonly {
  type: TestQuestionType;
  hint: string;
}[] = [
  { type: 'mcq', hint: 'Chọn 1 trong 4 nghĩa tiếng Việt' },
  { type: 'true_false', hint: 'Xác định cặp từ – nghĩa Đúng hay Sai' },
  { type: 'typing', hint: 'Nhìn nghĩa Việt, gõ từ tiếng Anh' },
];

const TIME_OPTIONS = [
  { value: 0, label: 'Không giới hạn' },
  { value: 5, label: '5 phút' },
  { value: 10, label: '10 phút' },
  { value: 15, label: '15 phút' },
] as const;

export function TestSetupView({
  setId,
  setTitle,
  totalCards,
  initialConfig,
  onStart,
}: TestSetupViewProps) {
  const presets = useMemo(
    () => buildTestCountPresets(totalCards),
    [totalCards],
  );

  const defaultCount = useMemo(() => {
    if (
      initialConfig?.questionCount &&
      initialConfig.questionCount <= totalCards
    ) {
      return initialConfig.questionCount;
    }
    return Math.min(10, totalCards);
  }, [initialConfig?.questionCount, totalCards]);

  const [questionCount, setQuestionCount] = useState<number>(defaultCount);
  const [selectedTypes, setSelectedTypes] = useState<TestQuestionType[]>(
    initialConfig?.types.length
      ? initialConfig.types
      : ['mcq', 'true_false', 'typing'],
  );
  const [timeLimitMinutes, setTimeLimitMinutes] = useState<number>(
    initialConfig?.timeLimitMinutes ?? 0,
  );

  const countOptions = useMemo(
    () =>
      presets.map((count) => ({
        value: count,
        label: count === totalCards ? `Tất cả (${count})` : `${count} câu`,
      })),
    [presets, totalCards],
  );

  const handleToggleType = (type: TestQuestionType) => {
    setSelectedTypes((prev) => {
      const exists = prev.includes(type);
      if (exists) {
        if (prev.length === 1) return prev; // Luôn giữ ít nhất 1 dạng câu hỏi
        return prev.filter((item) => item !== type);
      }
      return [...prev, type];
    });
  };

  const handleSubmit = () => {
    onStart({
      questionCount: Math.min(totalCards, Math.max(1, questionCount)),
      types: selectedTypes,
      timeLimitMinutes: timeLimitMinutes > 0 ? timeLimitMinutes : null,
    });
  };

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <header className="sticky top-0 z-20 h-14 border-b border-border bg-background px-4 sm:px-8">
        <div className="mx-auto flex h-full max-w-[1280px] items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              to={`/sets/${setId}`}
              aria-label="Quay về bộ thẻ"
              className="flex size-8 shrink-0 items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors hover:bg-gallery"
            >
              <X className="size-4" strokeWidth={1.8} />
            </Link>
            <p className="truncate text-sm font-medium text-foreground-soft">
              Kiểm tra · <span className="text-foreground">{setTitle}</span>
            </p>
          </div>
          <span className="shrink-0 text-xs font-medium text-muted-foreground tabular-nums">
            {totalCards} thuật ngữ
          </span>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-10 sm:px-6">
        <div className="w-full max-w-[560px] rounded-3xl border border-border bg-background p-6 shadow-[0_1px_3px_rgba(0,0,0,0.03)] sm:p-8">
          <div className="flex items-start gap-3.5">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-brand-soft text-brand">
              <ClipboardCheck className="size-5" strokeWidth={1.8} />
            </div>
            <div>
              <h1 className="font-heading text-xl font-semibold tracking-[-0.02em] text-foreground">
                Thiết lập bài kiểm tra
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                Hệ thống sẽ tự động xáo trộn câu hỏi từ bộ thẻ{' '}
                <span className="font-medium text-foreground">{setTitle}</span>.
              </p>
            </div>
          </div>

          <div className="mt-7 space-y-6">
            {/* 1. Số lượng câu hỏi */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground">
                  <SlidersHorizontal className="size-3.5 text-muted-foreground" />
                  Số lượng câu hỏi
                </span>
                <span className="text-xs text-muted-foreground tabular-nums">
                  Tối đa {totalCards} câu
                </span>
              </div>
              <SegmentedControl
                options={countOptions}
                value={questionCount}
                onChange={setQuestionCount}
                ariaLabel="Chọn số lượng câu hỏi"
                size="sm"
                fullWidth={countOptions.length <= 4}
              />
            </div>

            {/* 2. Dạng câu hỏi */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-foreground">
                  Dạng câu hỏi
                </span>
                <span className="text-xs text-muted-foreground">
                  Chọn ít nhất 1 dạng
                </span>
              </div>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                {ALL_TYPES.map(({ type, hint }) => {
                  const active = selectedTypes.includes(type);
                  return (
                    <button
                      key={type}
                      type="button"
                      onClick={() => handleToggleType(type)}
                      aria-pressed={active}
                      className={cn(
                        'flex cursor-pointer flex-col justify-between gap-2 rounded-2xl border p-3.5 text-left transition-all',
                        active
                          ? 'border-foreground bg-canvas/50 shadow-[0_1px_2px_rgba(0,0,0,0.03)]'
                          : 'border-border bg-background hover:border-border-strong',
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-foreground">
                          {TEST_QUESTION_TYPE_LABELS[type]}
                        </span>
                        <span
                          className={cn(
                            'flex size-4.5 shrink-0 items-center justify-center rounded-full border transition-colors',
                            active
                              ? 'border-primary bg-primary text-primary-foreground'
                              : 'border-border-strong bg-background',
                          )}
                        >
                          {active && (
                            <Check className="size-3" strokeWidth={2.5} />
                          )}
                        </span>
                      </div>
                      <p className="text-[11px] leading-snug text-muted-foreground">
                        {hint}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3. Thời gian làm bài */}
            <div className="space-y-2.5">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground">
                <Clock className="size-3.5 text-muted-foreground" />
                Thời gian làm bài
              </span>
              <SegmentedControl
                options={TIME_OPTIONS}
                value={timeLimitMinutes}
                onChange={setTimeLimitMinutes}
                ariaLabel="Chọn thời gian làm bài"
                size="sm"
                fullWidth
              />
            </div>
          </div>

          <div className="mt-8 flex items-center justify-between gap-3 border-t border-border pt-6">
            <Link
              to={`/sets/${setId}`}
              className="inline-flex h-11 items-center justify-center rounded-full border border-border bg-background px-5 text-sm font-medium text-foreground-soft transition-colors hover:bg-gallery hover:text-foreground"
            >
              Quay lại
            </Link>
            <button
              type="button"
              onClick={handleSubmit}
              className="inline-flex h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-brand px-6 text-sm font-semibold text-brand-foreground transition-opacity hover:opacity-92 sm:flex-none"
            >
              <Play className="size-4 fill-current" />
              Bắt đầu làm bài ({questionCount} câu)
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
