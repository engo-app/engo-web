import { cn } from '@/lib/utils';
import type { QuizAnswerDraft, QuizTakeQuestion } from '../types';

export interface QuizQuestionNavigatorProps {
  questions: readonly QuizTakeQuestion[];
  currentIndex: number;
  answers: Readonly<Record<string, QuizAnswerDraft>>;
  flaggedIds: ReadonlySet<string>;
  isSubmitting?: boolean;
  onSelectIndex: (index: number) => void;
  onRequestSubmit: () => void;
  className?: string;
}

export function isQuestionAnswered(
  draft: QuizAnswerDraft | undefined,
): boolean {
  if (!draft) return false;
  if (draft.selectedOptionId) return true;
  return Boolean(draft.textAnswer && draft.textAnswer.trim().length > 0);
}

export function QuizQuestionNavigator({
  questions,
  currentIndex,
  answers,
  flaggedIds,
  isSubmitting = false,
  onSelectIndex,
  onRequestSubmit,
  className,
}: QuizQuestionNavigatorProps) {
  const totalCount = questions.length;
  const answeredCount = questions.filter((q) =>
    isQuestionAnswered(answers[q.id]),
  ).length;
  const unansweredCount = totalCount - answeredCount;
  const flaggedCount = flaggedIds.size;

  const summaryMessage =
    unansweredCount > 0 && flaggedCount > 0
      ? `Còn ${unansweredCount} câu chưa trả lời và ${flaggedCount} câu đánh dấu xem lại.`
      : unansweredCount > 0
        ? `Còn ${unansweredCount} câu chưa trả lời.`
        : flaggedCount > 0
          ? `Đã trả lời đủ tất cả câu hỏi · còn ${flaggedCount} câu đánh dấu xem lại.`
          : 'Bạn đã trả lời đủ tất cả câu hỏi và sẵn sàng nộp bài.';

  return (
    <div
      className={cn(
        'rounded-2xl border border-border bg-background p-5',
        className,
      )}
    >
      <h2 className="font-heading text-base font-semibold tracking-[-0.015em] text-foreground">
        Danh sách câu hỏi
      </h2>
      <p className="mt-0.5 text-xs text-muted-foreground tabular-nums">
        Đã làm {answeredCount} / {totalCount} · Còn trống {unansweredCount} câu
      </p>

      {/* Lưới 5 cột — 4 trạng thái chuẩn Figma 14b */}
      <div className="mt-4 grid grid-cols-5 gap-2">
        {questions.map((question, idx) => {
          const isCurrent = idx === currentIndex;
          const isAnswered = isQuestionAnswered(answers[question.id]);
          const isFlagged = flaggedIds.has(question.id);

          return (
            <button
              key={question.id}
              type="button"
              onClick={() => onSelectIndex(idx)}
              aria-label={`Câu ${idx + 1}${isAnswered ? ', đã làm' : ', chưa làm'}${isFlagged ? ', đã đánh dấu' : ''}`}
              aria-current={isCurrent ? 'step' : undefined}
              className={cn(
                'relative flex h-9 cursor-pointer items-center justify-center rounded-lg border text-xs font-semibold tabular-nums transition-all',
                isCurrent
                  ? 'border-primary bg-primary text-primary-foreground'
                  : isFlagged
                    ? 'border-brand bg-brand-soft/60 text-brand'
                    : isAnswered
                      ? 'border-border-strong bg-gallery text-foreground'
                      : 'border-border bg-background text-muted-foreground hover:border-border-strong hover:text-foreground',
                isCurrent && isFlagged && 'ring-2 ring-brand ring-offset-1',
              )}
            >
              {idx + 1}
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

      {/* Chú thích 4 trạng thái */}
      <div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-2 border-t border-border pt-4 text-[11px] text-muted-foreground tabular-nums">
        <span className="inline-flex items-center gap-1.5">
          <span className="size-2.5 shrink-0 rounded-[3px] bg-primary" />
          Đang xem (1)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="size-2.5 shrink-0 rounded-[3px] border border-border-strong bg-gallery" />
          Đã làm ({answeredCount})
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="size-2.5 shrink-0 rounded-[3px] border border-brand bg-brand-soft" />
          Đánh dấu ({flaggedCount})
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="size-2.5 shrink-0 rounded-[3px] border border-border bg-background" />
          Chưa làm ({unansweredCount})
        </span>
      </div>

      {/* Hộp tóm tắt + nút nộp bài */}
      <div className="mt-4 rounded-xl border border-border bg-canvas/70 p-3.5">
        <p className="text-xs leading-relaxed text-muted-foreground">
          {summaryMessage}
        </p>
        <button
          type="button"
          disabled={isSubmitting}
          onClick={onRequestSubmit}
          className="mt-3 flex h-10 w-full cursor-pointer items-center justify-center rounded-full bg-primary px-4 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {isSubmitting ? 'Đang nộp bài...' : 'Nộp bài & Chấm điểm'}
        </button>
      </div>
    </div>
  );
}
