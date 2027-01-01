import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Clock,
  Flag,
  LayoutGrid,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { formatTestClock } from '@/features/study/utils/testEngine';
import {
  QUIZ_TYPE_BADGE_LABELS,
  type QuizAnswerDraft,
  type QuizTakeDetail,
  type SubmitQuizAnswerPayload,
  type SubmitQuizPayload,
} from '../types';
import {
  isQuestionAnswered,
  QuizQuestionNavigator,
} from './QuizQuestionNavigator';

export interface QuizTakeViewProps {
  quiz: QuizTakeDetail;
  backTo?: string;
  isSubmitting?: boolean;
  onSubmit: (payload: SubmitQuizPayload) => void | Promise<void>;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'] as const;

export function QuizTakeView({
  quiz,
  backTo = '/library',
  isSubmitting = false,
  onSubmit,
}: QuizTakeViewProps) {
  const questions = quiz.questions;
  const totalCount = questions.length;

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, QuizAnswerDraft>>({});
  const [flaggedIds, setFlaggedIds] = useState<Set<string>>(() => new Set());
  const [elapsedSec, setElapsedSec] = useState(0);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const hasSubmittedRef = useRef(false);

  const currentQuestion = questions[currentIndex] ?? null;
  const currentDraft = currentQuestion
    ? answers[currentQuestion.id]
    : undefined;
  const isCurrentAnswered = isQuestionAnswered(currentDraft);
  const isCurrentFlagged = currentQuestion
    ? flaggedIds.has(currentQuestion.id)
    : false;

  const answeredCount = useMemo(
    () => questions.filter((q) => isQuestionAnswered(answers[q.id])).length,
    [questions, answers],
  );
  const unansweredCount = totalCount - answeredCount;
  const flaggedCount = flaggedIds.size;
  const progressPercent =
    totalCount > 0 ? Math.round((answeredCount / totalCount) * 100) : 0;

  const timeLimitSec =
    quiz.timeLimitSec && quiz.timeLimitSec > 0 ? quiz.timeLimitSec : null;
  const displaySeconds =
    timeLimitSec !== null ? Math.max(0, timeLimitSec - elapsedSec) : elapsedSec;
  const isTimeWarning = timeLimitSec !== null && displaySeconds <= 60;

  const buildPayload = useCallback(
    (finalDurationSec: number): SubmitQuizPayload => {
      const answerList: SubmitQuizAnswerPayload[] = questions.map((q) => {
        const draft = answers[q.id];
        if (q.type === 'FILL_BLANK') {
          return {
            questionId: q.id,
            textAnswer: draft?.textAnswer?.trim() ?? '',
          };
        }
        return {
          questionId: q.id,
          ...(draft?.selectedOptionId
            ? { selectedOptionId: draft.selectedOptionId }
            : {}),
        };
      });

      return {
        durationSec: Math.max(1, Math.round(finalDurationSec)),
        answers: answerList,
      };
    },
    [answers, questions],
  );

  const finalizeSubmit = useCallback(
    (finalDurationSec: number) => {
      if (hasSubmittedRef.current) return;
      hasSubmittedRef.current = true;
      setConfirmOpen(false);
      setMobileNavOpen(false);
      void Promise.resolve(onSubmit(buildPayload(finalDurationSec))).catch(
        () => {
          hasSubmittedRef.current = false;
        },
      );
    },
    [buildPayload, onSubmit],
  );

  // Đồng hồ đếm từng giây
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (hasSubmittedRef.current) return;
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  // Tự động nộp khi hết giờ đếm ngược
  useEffect(() => {
    if (
      timeLimitSec !== null &&
      elapsedSec >= timeLimitSec &&
      !hasSubmittedRef.current
    ) {
      toast.info('Hết thời gian — bài làm đã được tự động nộp!');
      finalizeSubmit(timeLimitSec);
    }
  }, [elapsedSec, timeLimitSec, finalizeSubmit]);

  const handleSelectOption = useCallback(
    (questionId: string, optionId: string) => {
      setAnswers((prev) => ({
        ...prev,
        [questionId]: { selectedOptionId: optionId },
      }));
    },
    [],
  );

  const handleChangeTextAnswer = useCallback(
    (questionId: string, value: string) => {
      setAnswers((prev) => ({
        ...prev,
        [questionId]: { textAnswer: value },
      }));
    },
    [],
  );

  const handleToggleFlag = useCallback((questionId: string) => {
    setFlaggedIds((prev) => {
      const next = new Set(prev);
      if (next.has(questionId)) {
        next.delete(questionId);
      } else {
        next.add(questionId);
      }
      return next;
    });
  }, []);

  const handleJumpNextFlagged = () => {
    if (flaggedIds.size === 0) return;
    const flaggedIndexes = questions
      .map((q, idx) => (flaggedIds.has(q.id) ? idx : -1))
      .filter((idx) => idx >= 0);
    const nextIdx =
      flaggedIndexes.find((idx) => idx > currentIndex) ?? flaggedIndexes[0];
    if (nextIdx !== undefined) {
      setCurrentIndex(nextIdx);
    }
  };

  const handleRequestSubmit = () => {
    if (isSubmitting || hasSubmittedRef.current) return;
    setMobileNavOpen(false);
    setConfirmOpen(true);
  };

  // Phím tắt: 1-4 chọn đáp án, ← / → chuyển câu, F cắm cờ (tự tắt khi đang gõ input)
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (confirmOpen || !currentQuestion) return;

      const target = event.target as HTMLElement | null;
      const isTypingField =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.isContentEditable;
      if (isTypingField) return;

      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        setCurrentIndex((prev) => Math.max(0, prev - 1));
        return;
      }

      if (event.key === 'ArrowRight') {
        event.preventDefault();
        setCurrentIndex((prev) => Math.min(totalCount - 1, prev + 1));
        return;
      }

      if (event.key === 'f' || event.key === 'F') {
        event.preventDefault();
        handleToggleFlag(currentQuestion.id);
        return;
      }

      if (
        currentQuestion.type === 'MULTIPLE_CHOICE' ||
        currentQuestion.type === 'TRUE_FALSE'
      ) {
        const num = Number(event.key);
        if (
          Number.isInteger(num) &&
          num >= 1 &&
          num <= currentQuestion.options.length
        ) {
          event.preventDefault();
          const chosen = currentQuestion.options[num - 1];
          if (chosen) {
            handleSelectOption(currentQuestion.id, chosen.id);
          }
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    confirmOpen,
    currentQuestion,
    handleSelectOption,
    handleToggleFlag,
    totalCount,
  ]);

  if (!currentQuestion) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-4 text-center">
        <p className="font-heading text-lg font-semibold text-foreground">
          Bộ đề chưa có câu hỏi nào
        </p>
        <Link
          to={backTo}
          className="mt-4 inline-flex h-10 items-center rounded-full border border-border bg-background px-5 text-sm font-medium text-foreground hover:bg-gallery"
        >
          Quay lại
        </Link>
      </div>
    );
  }

  const isLastQuestion = currentIndex === totalCount - 1;

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      {/* Focus Header — chuẩn Figma 14b */}
      <header className="sticky top-0 z-30 border-b border-border bg-background/95 px-4 py-2.5 backdrop-blur-xs sm:px-8">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-3">
          {/* Trái: Nút thoát + Tiêu đề 2 dòng */}
          <div className="flex min-w-0 items-center gap-3">
            <Link
              to={backTo}
              aria-label="Thoát chế độ làm bài"
              className="flex size-9 shrink-0 items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors hover:bg-gallery"
            >
              <X className="size-4" strokeWidth={1.8} />
            </Link>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-foreground">
                {quiz.title}
              </p>
              <p className="truncate text-[11px] text-muted-foreground tabular-nums">
                Bộ đề trắc nghiệm · {totalCount} câu hỏi
              </p>
            </div>
          </div>

          {/* Giữa: Thanh tiến độ cam */}
          <div className="hidden items-center gap-3 md:flex">
            <div className="h-1.5 w-44 overflow-hidden rounded-full bg-gallery lg:w-52">
              <div
                className="h-full rounded-full bg-brand transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <span className="text-xs font-medium text-muted-foreground tabular-nums">
              {answeredCount} / {totalCount} câu
            </span>
          </div>

          {/* Phải: Đồng hồ + Pill đánh dấu + Nút mở danh sách (mobile) + Nộp bài */}
          <div className="flex shrink-0 items-center gap-2">
            <div
              className={cn(
                'inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-background px-3 text-xs font-semibold tabular-nums',
                isTimeWarning
                  ? 'border-destructive/40 bg-red-50 text-destructive'
                  : 'text-foreground',
              )}
            >
              <Clock
                className="size-3.5 text-muted-foreground"
                strokeWidth={1.8}
              />
              <span>{formatTestClock(displaySeconds)}</span>
            </div>

            {flaggedCount > 0 && (
              <button
                type="button"
                onClick={handleJumpNextFlagged}
                title="Chuyển nhanh tới câu đã đánh dấu"
                className="hidden h-9 cursor-pointer items-center gap-1.5 rounded-full border border-brand/30 bg-brand-soft px-3 text-xs font-semibold text-brand tabular-nums transition-opacity hover:opacity-90 sm:inline-flex"
              >
                <Flag className="size-3.5 fill-current" strokeWidth={1.8} />
                <span>{flaggedCount} đánh dấu</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Mở danh sách câu hỏi"
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-background px-3 text-xs font-medium text-foreground transition-colors hover:bg-gallery lg:hidden"
            >
              <LayoutGrid className="size-3.5" strokeWidth={1.8} />
              <span className="tabular-nums">
                {answeredCount}/{totalCount}
              </span>
            </button>

            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleRequestSubmit}
              className="inline-flex h-9 cursor-pointer items-center rounded-full bg-primary px-4 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {isSubmitting ? 'Đang nộp...' : 'Nộp bài'}
            </button>
          </div>
        </div>
      </header>

      {/* Main 2 cột — chuẩn Figma 14b */}
      <main className="mx-auto grid w-full max-w-[1160px] flex-1 grid-cols-1 gap-6 px-4 py-7 sm:px-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        {/* Cột trái: Card câu hỏi trung tâm */}
        <section className="flex flex-col justify-between self-start rounded-2xl border border-border bg-background p-6 sm:p-8">
          <div>
            {/* Header câu hỏi: Số câu + Badge dạng + Nút Flag */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-gallery px-3 py-1 text-xs font-semibold text-foreground tabular-nums">
                  Câu {currentIndex + 1} / {totalCount}
                </span>
                <span className="rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold text-brand">
                  {QUIZ_TYPE_BADGE_LABELS[currentQuestion.type]}
                </span>
              </div>

              <button
                type="button"
                onClick={() => handleToggleFlag(currentQuestion.id)}
                className={cn(
                  'inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-colors',
                  isCurrentFlagged
                    ? 'border-brand/40 bg-brand-soft text-brand'
                    : 'border-border bg-background text-muted-foreground hover:border-border-strong hover:text-foreground',
                )}
              >
                <Flag
                  className={cn('size-3.5', isCurrentFlagged && 'fill-current')}
                  strokeWidth={1.8}
                />
                <span>
                  {isCurrentFlagged
                    ? 'Đã đánh dấu xem lại'
                    : 'Đánh dấu xem lại'}
                </span>
              </button>
            </div>

            {/* Nội dung câu hỏi */}
            <h1 className="mt-5 font-heading text-xl leading-snug font-semibold tracking-[-0.02em] text-foreground sm:text-2xl">
              {currentQuestion.prompt}
            </h1>

            <p className="mt-2 text-xs text-muted-foreground">
              {currentQuestion.type === 'MULTIPLE_CHOICE' &&
                'Chọn 1 đáp án đúng nhất · Dùng phím 1–4 để chọn nhanh'}
              {currentQuestion.type === 'TRUE_FALSE' &&
                'Chọn Đúng hoặc Sai · Dùng phím 1–2 để chọn nhanh'}
              {currentQuestion.type === 'FILL_BLANK' &&
                'Nhập từ hoặc cụm từ còn thiếu vào ô bên dưới'}
            </p>

            {/* Khu vực trả lời cho 3 dạng câu hỏi */}
            <div className="mt-6">
              {currentQuestion.type === 'MULTIPLE_CHOICE' && (
                <div className="space-y-3">
                  {currentQuestion.options.map((option, idx) => {
                    const isSelected =
                      currentDraft?.selectedOptionId === option.id;
                    const letter = OPTION_LETTERS[idx] ?? String(idx + 1);

                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() =>
                          handleSelectOption(currentQuestion.id, option.id)
                        }
                        className={cn(
                          'flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border px-4 py-3.5 text-left text-sm transition-all',
                          isSelected
                            ? 'border-foreground bg-background font-medium text-foreground ring-1 ring-foreground'
                            : 'border-border bg-background text-foreground-soft hover:border-border-strong hover:bg-canvas/40 hover:text-foreground',
                        )}
                      >
                        <span className="flex min-w-0 items-center gap-3.5">
                          <span
                            className={cn(
                              'flex size-7 shrink-0 items-center justify-center rounded-lg text-xs font-semibold transition-colors',
                              isSelected
                                ? 'bg-primary text-primary-foreground'
                                : 'bg-gallery text-foreground-soft',
                            )}
                          >
                            {letter}
                          </span>
                          <span className="break-words">{option.label}</span>
                        </span>

                        {isSelected && (
                          <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                            <Check className="size-3" strokeWidth={2.5} />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}

              {currentQuestion.type === 'TRUE_FALSE' && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {currentQuestion.options.map((option) => {
                    const isSelected =
                      currentDraft?.selectedOptionId === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() =>
                          handleSelectOption(currentQuestion.id, option.id)
                        }
                        className={cn(
                          'flex h-12 cursor-pointer items-center justify-center gap-2 rounded-xl border text-sm font-semibold transition-all',
                          isSelected
                            ? 'border-primary bg-primary text-primary-foreground'
                            : 'border-border bg-background text-foreground-soft hover:border-border-strong hover:text-foreground',
                        )}
                      >
                        {isSelected && (
                          <Check className="size-4" strokeWidth={2.4} />
                        )}
                        <span>{option.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {currentQuestion.type === 'FILL_BLANK' && (
                <div className="space-y-2">
                  <input
                    type="text"
                    value={currentDraft?.textAnswer ?? ''}
                    onChange={(e) =>
                      handleChangeTextAnswer(currentQuestion.id, e.target.value)
                    }
                    placeholder="Nhập đáp án của bạn..."
                    autoComplete="off"
                    spellCheck={false}
                    className="h-12 w-full rounded-xl border border-border-strong bg-background px-4 text-sm text-foreground placeholder:text-muted-foreground/70 transition-colors focus:border-foreground focus:ring-1 focus:ring-foreground focus:outline-none"
                  />
                  <p className="text-xs text-muted-foreground">
                    Không phân biệt chữ hoa / thường khi chấm điểm
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Footer điều hướng Câu trước / Câu tiếp theo */}
          <div className="mt-8 flex items-center justify-between gap-3 border-t border-border pt-5">
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
              className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-background px-4 text-xs font-medium text-foreground transition-colors hover:bg-gallery disabled:cursor-not-allowed disabled:opacity-45"
            >
              <ArrowLeft className="size-3.5" strokeWidth={1.8} />
              <span>Câu trước</span>
            </button>

            <span className="hidden text-xs text-muted-foreground sm:inline">
              {isCurrentAnswered
                ? 'Đã tự động lưu đáp án'
                : 'Dùng phím ← → để chuyển câu'}
            </span>

            {isLastQuestion ? (
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleRequestSubmit}
                className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full bg-brand px-5 text-xs font-semibold text-brand-foreground transition-opacity hover:opacity-92 disabled:opacity-50"
              >
                <span>
                  {isSubmitting ? 'Đang nộp...' : 'Nộp bài & Chấm điểm'}
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() =>
                  setCurrentIndex((prev) => Math.min(totalCount - 1, prev + 1))
                }
                className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full bg-primary px-5 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90"
              >
                <span>Câu tiếp theo</span>
                <ArrowRight className="size-3.5" strokeWidth={1.8} />
              </button>
            )}
          </div>
        </section>

        {/* Cột phải sticky (Desktop): Question Navigator */}
        <aside className="hidden self-start lg:sticky lg:top-20 lg:block">
          <QuizQuestionNavigator
            questions={questions}
            currentIndex={currentIndex}
            answers={answers}
            flaggedIds={flaggedIds}
            isSubmitting={isSubmitting}
            onSelectIndex={setCurrentIndex}
            onRequestSubmit={handleRequestSubmit}
          />
        </aside>
      </main>

      {/* Drawer Question Navigator cho Mobile */}
      {mobileNavOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Danh sách câu hỏi"
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-3 backdrop-blur-[2px] lg:hidden"
          onClick={() => setMobileNavOpen(false)}
        >
          <div
            className="max-h-[82vh] w-full max-w-md overflow-y-auto rounded-2xl bg-background shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
              <span className="text-sm font-semibold text-foreground">
                Điều hướng câu hỏi
              </span>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                aria-label="Đóng"
                className="flex size-8 cursor-pointer items-center justify-center rounded-full border border-border text-foreground hover:bg-gallery"
              >
                <X className="size-4" />
              </button>
            </div>
            <QuizQuestionNavigator
              questions={questions}
              currentIndex={currentIndex}
              answers={answers}
              flaggedIds={flaggedIds}
              isSubmitting={isSubmitting}
              onSelectIndex={(idx) => {
                setCurrentIndex(idx);
                setMobileNavOpen(false);
              }}
              onRequestSubmit={handleRequestSubmit}
              className="border-0"
            />
          </div>
        </div>
      )}

      {/* Modal xác nhận nộp bài */}
      {confirmOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Xác nhận nộp bài"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-[2px]"
        >
          <div className="w-full max-w-[420px] rounded-2xl border border-border bg-background p-6 shadow-xl">
            <h3 className="font-heading text-lg font-semibold text-foreground">
              Xác nhận nộp bài?
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
              Kiểm tra nhanh trạng thái bài làm trước khi hệ thống chấm điểm:
            </p>

            <div className="mt-4 grid grid-cols-3 gap-2.5 text-center tabular-nums">
              <div className="rounded-xl border border-border bg-canvas/70 px-3 py-2.5">
                <p className="font-heading text-lg font-bold text-foreground">
                  {answeredCount}
                </p>
                <p className="text-[11px] text-muted-foreground">Đã trả lời</p>
              </div>
              <div className="rounded-xl border border-border bg-canvas/70 px-3 py-2.5">
                <p
                  className={cn(
                    'font-heading text-lg font-bold',
                    unansweredCount > 0
                      ? 'text-destructive'
                      : 'text-foreground',
                  )}
                >
                  {unansweredCount}
                </p>
                <p className="text-[11px] text-muted-foreground">Bỏ trống</p>
              </div>
              <div className="rounded-xl border border-border bg-canvas/70 px-3 py-2.5">
                <p
                  className={cn(
                    'font-heading text-lg font-bold',
                    flaggedCount > 0 ? 'text-brand' : 'text-foreground',
                  )}
                >
                  {flaggedCount}
                </p>
                <p className="text-[11px] text-muted-foreground">Đánh dấu</p>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="h-9 cursor-pointer rounded-full border border-border bg-background px-4 text-xs font-medium text-foreground transition-colors hover:bg-gallery"
              >
                Quay lại làm tiếp
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => finalizeSubmit(elapsedSec)}
                className="h-9 cursor-pointer rounded-full bg-brand px-5 text-xs font-semibold text-brand-foreground transition-opacity hover:opacity-92 disabled:opacity-50"
              >
                {isSubmitting ? 'Đang nộp...' : 'Xác nhận nộp bài'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
