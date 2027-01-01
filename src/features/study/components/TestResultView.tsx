import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Flag, Flame, RotateCcw, X } from 'lucide-react';
import {
  SegmentedControl,
  type SegmentedOption,
} from '@/components/ui/segmented-control';
import { cn } from '@/lib/utils';
import type { SessionAnswerItem } from '../studyApi';
import {
  formatTestClock,
  TEST_QUESTION_TYPE_LABELS,
  type TestGradedResult,
} from '../utils/testEngine';

export interface TestResultReviewItem {
  id: string;
  index: number;
  typeLabel: string;
  prompt: string;
  userAnswer: string;
  correctAnswer: string;
  isCorrect: boolean;
  isFlagged?: boolean;
  explanation?: string;
  mcqOptions?: Array<{
    letter: 'A' | 'B' | 'C' | 'D';
    text: string;
    isCorrect: boolean;
  }>;
}

export interface TestResultViewProps {
  title: string;
  backTo: string;
  backLabel?: string;
  correctItems: number;
  totalItems: number;
  scorePercent: number;
  durationSec: number;
  streakDays?: number | null;
  items: readonly TestResultReviewItem[];
  onRetryAll?: () => void;
  retryAllTo?: string;
  onReviewWrong?: () => void;
}

type ReviewFilter = 'all' | 'wrong' | 'flagged';

export function mapGradedResultToReviewItems(
  graded: TestGradedResult,
): TestResultReviewItem[] {
  return graded.items.map(
    ({ question, userAnswer, correctAnswer, isCorrect, isFlagged }) => {
      let prompt = question.term;
      let explanation: string | undefined;

      if (question.type === 'true_false') {
        prompt = `${question.term} = ${question.displayedDefinition ?? question.definition}`;
        explanation = question.isStatementTrue
          ? `Chính xác: "${question.term}" có nghĩa là "${question.definition}".`
          : `Sai: "${question.term}" có nghĩa đúng là "${question.definition}".`;
      } else if (question.type === 'typing') {
        prompt = question.definition;
        explanation = question.ipa
          ? `Từ đúng: ${question.term} (${question.ipa})`
          : undefined;
      } else if (question.exampleSentence) {
        explanation = `Ví dụ: ${question.exampleSentence}`;
      }

      return {
        id: question.id,
        index: question.index,
        typeLabel: TEST_QUESTION_TYPE_LABELS[question.type],
        prompt,
        userAnswer: userAnswer || '(Chưa trả lời)',
        correctAnswer,
        isCorrect,
        isFlagged,
        explanation,
        mcqOptions: question.options?.map((opt) => ({
          letter: opt.letter,
          text: opt.text,
          isCorrect: opt.isCorrect,
        })),
      };
    },
  );
}

export function mapSessionAnswersToReviewItems(
  answers: readonly SessionAnswerItem[] | null | undefined,
): TestResultReviewItem[] {
  if (!answers || answers.length === 0) return [];
  return answers.map((item, idx) => ({
    id: `${idx + 1}-${item.cardId ?? item.prompt}`,
    index: idx + 1,
    typeLabel: 'Câu hỏi kiểm tra',
    prompt: item.prompt,
    userAnswer: item.userAnswer || '(Chưa trả lời)',
    correctAnswer: item.correctAnswer,
    isCorrect: item.isCorrect,
    explanation: item.explanation,
  }));
}

export function TestResultView({
  title,
  backTo,
  backLabel = 'Về bộ thẻ',
  correctItems,
  totalItems,
  scorePercent,
  durationSec,
  streakDays,
  items,
  onRetryAll,
  retryAllTo,
  onReviewWrong,
}: TestResultViewProps) {
  const wrongCount = Math.max(0, totalItems - correctItems);
  const flaggedCount = useMemo(
    () => items.filter((item) => item.isFlagged).length,
    [items],
  );

  const [filter, setFilter] = useState<ReviewFilter>(
    wrongCount > 0 ? 'wrong' : 'all',
  );

  const filterOptions = useMemo<SegmentedOption<ReviewFilter>[]>(() => {
    const base: SegmentedOption<ReviewFilter>[] = [
      { value: 'all', label: `Tất cả (${items.length})` },
      { value: 'wrong', label: `Câu sai (${wrongCount})` },
    ];
    if (flaggedCount > 0) {
      base.push({ value: 'flagged', label: `Đánh dấu (${flaggedCount})` });
    }
    return base;
  }, [items.length, wrongCount, flaggedCount]);

  const effectiveFilter: ReviewFilter =
    filter === 'flagged' && flaggedCount === 0 ? 'all' : filter;

  const filteredItems = useMemo(() => {
    if (effectiveFilter === 'wrong') {
      return items.filter((item) => !item.isCorrect);
    }
    if (effectiveFilter === 'flagged') {
      return items.filter((item) => item.isFlagged);
    }
    return items;
  }, [items, effectiveFilter]);

  const safePercent = Math.min(100, Math.max(0, Math.round(scorePercent)));

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      {/* Header — chuẩn Figma Frame 15 */}
      <header className="sticky top-0 z-30 h-14 border-b border-border bg-background/95 px-4 backdrop-blur-xs sm:px-8">
        <div className="mx-auto flex h-full max-w-[1280px] items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              to={backTo}
              aria-label="Quay lại"
              className="flex size-8 shrink-0 items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors hover:bg-gallery"
            >
              <X className="size-4" strokeWidth={1.8} />
            </Link>
            <span className="text-sm font-semibold text-foreground">
              Kết quả bài làm
            </span>
          </div>

          <p className="hidden truncate text-sm text-muted-foreground md:block">
            {title}
          </p>

          <div className="flex shrink-0 items-center gap-2">
            {onRetryAll ? (
              <button
                type="button"
                onClick={onRetryAll}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-background px-4 text-xs font-medium text-foreground transition-colors hover:border-border-strong hover:bg-gallery"
              >
                <RotateCcw className="size-3.5" strokeWidth={1.8} />
                Làm lại đề
              </button>
            ) : retryAllTo ? (
              <Link
                to={retryAllTo}
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-background px-4 text-xs font-medium text-foreground transition-colors hover:border-border-strong hover:bg-gallery"
              >
                <RotateCcw className="size-3.5" strokeWidth={1.8} />
                Làm lại đề
              </Link>
            ) : null}

            {wrongCount > 0 && onReviewWrong ? (
              <button
                type="button"
                onClick={onReviewWrong}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-brand px-4 text-xs font-semibold text-brand-foreground transition-opacity hover:opacity-92"
              >
                Ôn {wrongCount} câu sai
                <ArrowRight className="size-3.5" strokeWidth={2} />
              </button>
            ) : (
              <Link
                to={backTo}
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-brand px-4 text-xs font-semibold text-brand-foreground transition-opacity hover:opacity-92"
              >
                {backLabel}
                <ArrowRight className="size-3.5" strokeWidth={2} />
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[920px] flex-1 space-y-7 px-4 py-8 sm:px-6">
        {/* Thẻ tổng điểm lớn — chuẩn Figma Frame 15 */}
        <section className="rounded-3xl border border-border bg-background p-6 sm:p-7">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-3">
              <p className="font-heading text-3xl font-bold tracking-[-0.03em] text-foreground tabular-nums sm:text-4xl">
                {correctItems} / {totalItems}
              </p>
              <span className="rounded-full bg-gallery px-3 py-1 text-xs font-semibold text-foreground-soft tabular-nums">
                {safePercent}% chính xác
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground tabular-nums">
              <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                <span className="size-2 rounded-full bg-ok" />
                {correctItems} câu đúng
              </span>
              <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                <span className="size-2 rounded-full bg-destructive" />
                {wrongCount} câu sai
              </span>
              <span>Thời gian: {formatTestClock(durationSec)}</span>
              {typeof streakDays === 'number' && streakDays > 0 && (
                <span className="inline-flex items-center gap-1 font-semibold text-brand">
                  <Flame className="size-3.5 fill-current" />
                  {streakDays} ngày
                </span>
              )}
            </div>
          </div>

          <div className="mt-5 h-1.5 w-full overflow-hidden rounded-full bg-gallery">
            <div
              className="h-full rounded-full bg-primary transition-all duration-500"
              style={{ width: `${safePercent}%` }}
            />
          </div>
        </section>

        {/* Bộ lọc + Danh sách xem lại từng câu */}
        <section className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="font-heading text-lg font-semibold tracking-[-0.015em] text-foreground">
              Xem lại từng câu
            </h2>

            <SegmentedControl
              options={filterOptions}
              value={effectiveFilter}
              onChange={setFilter}
              ariaLabel="Lọc danh sách câu hỏi"
              size="sm"
            />
          </div>

          {filteredItems.length === 0 ? (
            <div className="rounded-2xl border border-border bg-background px-6 py-12 text-center">
              <p className="font-heading text-base font-semibold text-foreground">
                {effectiveFilter === 'wrong'
                  ? 'Tuyệt vời! Bạn không làm sai câu nào 🎉'
                  : 'Không có câu hỏi nào trong mục này.'}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Chuyển sang tab &ldquo;Tất cả&rdquo; để xem lại toàn bộ đáp án.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredItems.map((item) => (
                <article
                  key={item.id}
                  className="rounded-2xl border border-border bg-background p-5 sm:p-6"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground tabular-nums">
                      <span>
                        Câu {item.index} · {item.typeLabel}
                      </span>
                      {item.isFlagged && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-brand-soft px-2 py-0.5 text-[11px] font-medium text-brand">
                          <Flag className="size-3 fill-current" />
                          Đánh dấu
                        </span>
                      )}
                    </div>

                    <span
                      className={cn(
                        'rounded-full px-2.5 py-0.5 text-xs font-medium',
                        item.isCorrect
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-red-50 text-red-600',
                      )}
                    >
                      {item.isCorrect ? 'Chính xác' : 'Chưa đúng'}
                    </span>
                  </div>

                  <h3 className="mt-3 font-heading text-base font-semibold text-foreground sm:text-lg">
                    {item.prompt}
                  </h3>

                  {/* Nếu có 4 lựa chọn MCQ -> render lưới 2x2 chuẩn Figma Frame 15 */}
                  {item.mcqOptions && item.mcqOptions.length > 0 ? (
                    <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {item.mcqOptions.map((opt) => {
                        const isPicked = opt.text === item.userAnswer;
                        const isRight = opt.isCorrect;
                        const isWrongPick = isPicked && !isRight;

                        return (
                          <div
                            key={`${item.id}-${opt.letter}`}
                            className={cn(
                              'flex items-center justify-between gap-3 rounded-xl border px-3.5 py-3 text-sm',
                              isRight
                                ? 'border-emerald-300 bg-emerald-50/70 text-emerald-900'
                                : isWrongPick
                                  ? 'border-red-300 bg-red-50/70 text-red-900'
                                  : 'border-border bg-background text-muted-foreground',
                            )}
                          >
                            <span className="flex min-w-0 items-center gap-2">
                              {isRight ? (
                                <Check
                                  className="size-4 shrink-0 text-emerald-600"
                                  strokeWidth={2.2}
                                />
                              ) : isWrongPick ? (
                                <X
                                  className="size-4 shrink-0 text-red-600"
                                  strokeWidth={2.2}
                                />
                              ) : null}
                              <span
                                className={cn(
                                  'break-words',
                                  (isRight || isWrongPick) && 'font-medium',
                                )}
                              >
                                {opt.letter}. {opt.text}
                              </span>
                            </span>

                            {isRight && (
                              <span className="shrink-0 text-[11px] font-semibold text-emerald-700">
                                Đáp án đúng
                              </span>
                            )}
                            {isWrongPick && (
                              <span className="shrink-0 text-[11px] font-semibold text-red-600">
                                Bạn chọn
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    /* Các dạng Đúng/Sai, Gõ từ hoặc tải từ lịch sử DB */
                    <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      <div
                        className={cn(
                          'flex items-center justify-between gap-3 rounded-xl border px-3.5 py-3 text-sm',
                          item.isCorrect
                            ? 'border-emerald-300 bg-emerald-50/70 text-emerald-900'
                            : 'border-red-300 bg-red-50/70 text-red-900',
                        )}
                      >
                        <span className="flex min-w-0 items-center gap-2 font-medium">
                          {item.isCorrect ? (
                            <Check
                              className="size-4 shrink-0 text-emerald-600"
                              strokeWidth={2.2}
                            />
                          ) : (
                            <X
                              className="size-4 shrink-0 text-red-600"
                              strokeWidth={2.2}
                            />
                          )}
                          <span className="break-words">{item.userAnswer}</span>
                        </span>
                        <span
                          className={cn(
                            'shrink-0 text-[11px] font-semibold',
                            item.isCorrect
                              ? 'text-emerald-700'
                              : 'text-red-600',
                          )}
                        >
                          Bạn trả lời
                        </span>
                      </div>

                      {!item.isCorrect && (
                        <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-300 bg-emerald-50/70 px-3.5 py-3 text-sm text-emerald-900">
                          <span className="flex min-w-0 items-center gap-2 font-medium">
                            <Check
                              className="size-4 shrink-0 text-emerald-600"
                              strokeWidth={2.2}
                            />
                            <span className="break-words">
                              {item.correctAnswer}
                            </span>
                          </span>
                          <span className="shrink-0 text-[11px] font-semibold text-emerald-700">
                            Đáp án đúng
                          </span>
                        </div>
                      )}
                    </div>
                  )}

                  {item.explanation && (
                    <p className="mt-4 border-t border-border pt-3 text-xs leading-relaxed text-muted-foreground">
                      <span className="font-semibold text-foreground">
                        Giải thích:{' '}
                      </span>
                      {item.explanation}
                    </p>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
