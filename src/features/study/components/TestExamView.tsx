import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Clock, Flag, Send, X } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import {
  formatTestClock,
  gradeTest,
  TEST_QUESTION_TYPE_LABELS,
  type TestGradedResult,
  type TestQuestion,
} from '../utils/testEngine';

interface TestExamViewProps {
  setId: string;
  setTitle: string;
  questions: readonly TestQuestion[];
  timeLimitMinutes: number | null;
  isSubmitting?: boolean;
  onSubmit: (result: TestGradedResult) => void;
}

export function TestExamView({
  setId,
  setTitle,
  questions,
  timeLimitMinutes,
  isSubmitting = false,
  onSubmit,
}: TestExamViewProps) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [flaggedIds, setFlaggedIds] = useState<Set<string>>(() => new Set());
  const [activeQuestionId, setActiveQuestionId] = useState<string>(
    () => questions[0]?.id ?? '',
  );
  const [elapsedSec, setElapsedSec] = useState(0);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const hasSubmittedRef = useRef(false);
  const cardRefs = useRef<Record<string, HTMLElement | null>>({});

  const timeLimitSec =
    timeLimitMinutes && timeLimitMinutes > 0 ? timeLimitMinutes * 60 : null;

  const answeredCount = useMemo(
    () =>
      questions.filter((q) => (answers[q.id] ?? '').trim().length > 0).length,
    [questions, answers],
  );

  const unansweredCount = questions.length - answeredCount;
  const progressPercent =
    questions.length > 0
      ? Math.round((answeredCount / questions.length) * 100)
      : 0;

  const displaySeconds =
    timeLimitSec !== null ? Math.max(0, timeLimitSec - elapsedSec) : elapsedSec;
  const isTimeWarning = timeLimitSec !== null && displaySeconds <= 60;

  const finalizeSubmit = useCallback(
    (finalDurationSec: number) => {
      if (hasSubmittedRef.current) return;
      hasSubmittedRef.current = true;
      setConfirmOpen(false);
      const graded = gradeTest(
        questions,
        answers,
        flaggedIds,
        Math.max(1, finalDurationSec),
      );
      onSubmit(graded);
    },
    [questions, answers, flaggedIds, onSubmit],
  );

  // Đồng hồ đếm từng giây
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (hasSubmittedRef.current) return;
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  // Tự động nộp bài khi hết giờ đếm ngược
  useEffect(() => {
    if (
      timeLimitSec !== null &&
      elapsedSec >= timeLimitSec &&
      !hasSubmittedRef.current
    ) {
      toast.info('Hết thời gian — bài kiểm tra đã được tự động nộp!');
      finalizeSubmit(timeLimitSec);
    }
  }, [elapsedSec, timeLimitSec, finalizeSubmit]);

  const handleSelectAnswer = (questionId: string, value: string) => {
    setActiveQuestionId(questionId);
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
  };

  const handleToggleFlag = (questionId: string) => {
    setFlaggedIds((prev) => {
      const next = new Set(prev);
      if (next.has(questionId)) {
        next.delete(questionId);
      } else {
        next.add(questionId);
      }
      return next;
    });
  };

  const handleJumpToQuestion = (questionId: string) => {
    setActiveQuestionId(questionId);
    const el = cardRefs.current[questionId];
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const handleRequestSubmit = () => {
    if (isSubmitting || hasSubmittedRef.current) return;
    if (unansweredCount > 0) {
      setConfirmOpen(true);
      return;
    }
    finalizeSubmit(elapsedSec);
  };

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      {/* Header Focus Mode — chuẩn Figma Frame 10 */}
      <header className="sticky top-0 z-30 h-14 border-b border-border bg-background/95 px-4 backdrop-blur-xs sm:px-8">
        <div className="mx-auto flex h-full max-w-[1280px] items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              to={`/sets/${setId}`}
              aria-label="Thoát chế độ kiểm tra"
              className="flex size-8 shrink-0 items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors hover:bg-gallery"
            >
              <X className="size-4" strokeWidth={1.8} />
            </Link>
            <p className="truncate text-sm font-medium text-foreground-soft">
              Kiểm tra · <span className="text-foreground">{setTitle}</span>
            </p>
          </div>

          <div className="hidden items-center gap-3 md:flex">
            <div className="h-1.5 w-48 overflow-hidden rounded-full bg-gallery">
              <div
                className="h-full rounded-full bg-brand transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <span className="text-xs font-medium text-muted-foreground tabular-nums">
              Đã làm {answeredCount} / {questions.length}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <div
              className={cn(
                'inline-flex items-center gap-1.5 text-sm font-semibold tabular-nums',
                isTimeWarning ? 'text-destructive' : 'text-foreground',
              )}
            >
              <Clock
                className="size-4 text-muted-foreground"
                strokeWidth={1.8}
              />
              <span>{formatTestClock(displaySeconds)}</span>
            </div>

            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleRequestSubmit}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-brand px-4 text-xs font-semibold text-brand-foreground transition-opacity hover:opacity-92 disabled:opacity-50"
            >
              {isSubmitting ? 'Đang nộp...' : 'Nộp bài'}
            </button>
          </div>
        </div>
      </header>

      {/* Main 2 cột — chuẩn Figma Frame 10 */}
      <main className="mx-auto grid w-full max-w-[1120px] flex-1 grid-cols-1 gap-6 px-4 py-7 sm:px-6 lg:grid-cols-[minmax(0,1fr)_272px]">
        {/* Cột trái: Danh sách câu hỏi */}
        <div className="space-y-5">
          {questions.map((question) => {
            const currentAnswer = answers[question.id] ?? '';
            const isFlagged = flaggedIds.has(question.id);
            const isActive = activeQuestionId === question.id;

            return (
              <section
                key={question.id}
                ref={(node) => {
                  cardRefs.current[question.id] = node;
                }}
                onClick={() => setActiveQuestionId(question.id)}
                className={cn(
                  'rounded-2xl border bg-background p-5 transition-colors sm:p-6',
                  isActive ? 'border-border-strong' : 'border-border',
                )}
              >
                {/* Header thẻ câu hỏi */}
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-medium text-muted-foreground tabular-nums">
                    Câu {question.index} ·{' '}
                    {TEST_QUESTION_TYPE_LABELS[question.type]}
                  </span>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleToggleFlag(question.id);
                    }}
                    aria-label={
                      isFlagged ? 'Bỏ đánh dấu câu hỏi' : 'Đánh dấu xem lại'
                    }
                    title={isFlagged ? 'Bỏ đánh dấu' : 'Đánh dấu xem lại'}
                    className={cn(
                      'flex size-8 cursor-pointer items-center justify-center rounded-lg border transition-colors',
                      isFlagged
                        ? 'border-brand/40 bg-brand-soft text-brand'
                        : 'border-border bg-background text-muted-foreground hover:border-border-strong hover:text-foreground',
                    )}
                  >
                    <Flag
                      className={cn('size-3.5', isFlagged && 'fill-current')}
                      strokeWidth={1.8}
                    />
                  </button>
                </div>

                {/* DẠNG 1: Trắc nghiệm 4 đáp án */}
                {question.type === 'mcq' && (
                  <div className="mt-4">
                    <p className="text-xs text-muted-foreground">
                      Nghĩa tiếng Việt của từ:
                    </p>
                    <div className="mt-1.5 flex flex-wrap items-baseline gap-2.5">
                      <h2 className="font-heading text-2xl font-bold tracking-[-0.025em] text-foreground sm:text-[28px]">
                        {question.term}
                      </h2>
                      {question.ipa && (
                        <span className="text-sm text-muted-foreground">
                          {question.ipa}
                        </span>
                      )}
                    </div>

                    <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {(question.options ?? []).map((option) => {
                        const isSelected = currentAnswer === option.text;
                        return (
                          <button
                            key={option.id}
                            type="button"
                            onClick={() =>
                              handleSelectAnswer(question.id, option.text)
                            }
                            className={cn(
                              'flex cursor-pointer items-center justify-between gap-3 rounded-xl border px-4 py-3.5 text-left text-sm transition-all',
                              isSelected
                                ? 'border-foreground bg-canvas/50 font-medium text-foreground ring-1 ring-foreground'
                                : 'border-border bg-background text-foreground-soft hover:border-border-strong hover:text-foreground',
                            )}
                          >
                            <span className="flex min-w-0 items-center gap-3">
                              <span
                                className={cn(
                                  'shrink-0 text-xs font-semibold',
                                  isSelected
                                    ? 'text-foreground'
                                    : 'text-muted-foreground',
                                )}
                              >
                                {option.letter}
                              </span>
                              <span className="break-words">{option.text}</span>
                            </span>

                            <span
                              className={cn(
                                'flex size-4.5 shrink-0 items-center justify-center rounded-full border transition-colors',
                                isSelected
                                  ? 'border-foreground'
                                  : 'border-border-strong',
                              )}
                            >
                              {isSelected && (
                                <span className="size-2.5 rounded-full bg-foreground" />
                              )}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* DẠNG 2: Đúng / Sai */}
                {question.type === 'true_false' && (
                  <div className="mt-4">
                    <div className="rounded-xl border border-border bg-canvas/60 px-4 py-3.5 text-sm text-foreground">
                      <span className="font-heading text-base font-bold text-foreground">
                        {question.term}
                      </span>
                      <span className="mx-2 text-muted-foreground">=</span>
                      <span className="text-foreground-soft">
                        {question.displayedDefinition}
                      </span>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-3">
                      {(['Đúng', 'Sai'] as const).map((choice) => {
                        const isSelected = currentAnswer === choice;
                        return (
                          <button
                            key={choice}
                            type="button"
                            onClick={() =>
                              handleSelectAnswer(question.id, choice)
                            }
                            className={cn(
                              'flex h-11 cursor-pointer items-center justify-center rounded-xl border text-sm transition-all',
                              isSelected
                                ? 'border-foreground bg-canvas/50 font-semibold text-foreground ring-1 ring-foreground'
                                : 'border-border bg-background font-medium text-foreground-soft hover:border-border-strong hover:text-foreground',
                            )}
                          >
                            {choice}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* DẠNG 3: Gõ từ tiếng Anh */}
                {question.type === 'typing' && (
                  <div className="mt-4">
                    <h2 className="font-heading text-lg font-semibold tracking-[-0.015em] text-foreground sm:text-xl">
                      {question.definition}
                    </h2>

                    <input
                      type="text"
                      value={currentAnswer}
                      onFocus={() => setActiveQuestionId(question.id)}
                      onChange={(e) =>
                        handleSelectAnswer(question.id, e.target.value)
                      }
                      placeholder="Nhập đáp án tiếng Anh..."
                      autoComplete="off"
                      spellCheck={false}
                      className="mt-4 h-11 w-full rounded-xl border border-border bg-background px-4 text-sm text-foreground placeholder:text-muted-foreground/70 transition-colors focus:border-foreground focus:outline-none"
                    />
                  </div>
                )}
              </section>
            );
          })}

          {/* Nút nộp bài cuối trang cho tiện */}
          <div className="flex justify-end pt-2">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleRequestSubmit}
              className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full bg-brand px-7 text-sm font-semibold text-brand-foreground transition-opacity hover:opacity-92 disabled:opacity-50"
            >
              <Send className="size-4" strokeWidth={1.8} />
              {isSubmitting ? 'Đang chấm điểm...' : 'Nộp bài kiểm tra'}
            </button>
          </div>
        </div>

        {/* Cột phải sticky: Danh sách câu hỏi — chuẩn Figma Frame 10 */}
        <aside className="self-start lg:sticky lg:top-20">
          <div className="rounded-2xl border border-border bg-background p-5">
            <h2 className="font-heading text-base font-semibold tracking-[-0.015em] text-foreground">
              Danh sách câu hỏi
            </h2>

            {/* Chú thích trạng thái */}
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <span className="size-2.5 rounded-[3px] bg-primary" />
                Đã làm
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="size-2.5 rounded-[3px] border border-border-strong bg-background" />
                Chưa làm
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-brand" />
                Đánh dấu
              </span>
            </div>

            {/* Lưới 5 cột */}
            <div className="mt-4 grid grid-cols-5 gap-2">
              {questions.map((q) => {
                const isAnswered = (answers[q.id] ?? '').trim().length > 0;
                const isFlagged = flaggedIds.has(q.id);
                const isActive = activeQuestionId === q.id;

                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => handleJumpToQuestion(q.id)}
                    className={cn(
                      'relative flex h-9 cursor-pointer items-center justify-center rounded-lg border text-xs font-semibold tabular-nums transition-all',
                      isAnswered
                        ? 'border-primary bg-primary text-primary-foreground'
                        : 'border-border bg-background text-foreground hover:border-border-strong',
                      isActive &&
                        (isAnswered
                          ? 'ring-2 ring-brand ring-offset-1'
                          : 'border-brand text-brand ring-1 ring-brand'),
                    )}
                  >
                    {q.index}
                    {isFlagged && (
                      <span
                        aria-hidden="true"
                        className="absolute top-1 right-1 size-1.5 rounded-full bg-brand"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </aside>
      </main>

      {/* Modal xác nhận khi vẫn còn câu bỏ trống */}
      {confirmOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-[2px]"
        >
          <div className="w-full max-w-[400px] rounded-2xl border border-border bg-background p-6 shadow-xl">
            <div className="flex items-start gap-3">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand">
                <AlertTriangle className="size-5" strokeWidth={1.8} />
              </div>
              <div>
                <h3 className="font-heading text-base font-semibold text-foreground">
                  Vẫn còn {unansweredCount} câu chưa làm
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  Các câu bỏ trống sẽ bị tính là chưa đúng. Bạn có muốn nộp bài
                  ngay bây giờ không?
                </p>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="h-9 cursor-pointer rounded-full border border-border bg-background px-4 text-xs font-medium text-foreground transition-colors hover:bg-gallery"
              >
                Làm tiếp
              </button>
              <button
                type="button"
                onClick={() => finalizeSubmit(elapsedSec)}
                className="h-9 cursor-pointer rounded-full bg-brand px-5 text-xs font-semibold text-brand-foreground transition-opacity hover:opacity-92"
              >
                Nộp bài ngay
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
