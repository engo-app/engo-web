import { ArrowDown, ArrowUp, Check, Copy, Trash2 } from 'lucide-react';
import type {
  FieldErrors,
  UseFormRegister,
  UseFormSetValue,
  UseFormWatch,
} from 'react-hook-form';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import type {
  QuizEditorFormValues,
  QuizQuestionTypeValue,
} from '../schemas/quizEditorSchema';

interface QuizQuestionCardProps {
  index: number;
  totalQuestions: number;
  register: UseFormRegister<QuizEditorFormValues>;
  watch: UseFormWatch<QuizEditorFormValues>;
  setValue: UseFormSetValue<QuizEditorFormValues>;
  errors?: FieldErrors<QuizEditorFormValues['questions'][number]>;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onDuplicate: () => void;
  onRemove: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

export function QuizQuestionCard({
  index,
  totalQuestions,
  register,
  watch,
  setValue,
  errors,
  onMoveUp,
  onMoveDown,
  onDuplicate,
  onRemove,
}: QuizQuestionCardProps) {
  const questionType = watch(`questions.${index}.type`);
  const correctOptionIndex = watch(`questions.${index}.correctOptionIndex`);

  const handleTypeChange = (nextType: QuizQuestionTypeValue) => {
    setValue(`questions.${index}.type`, nextType, { shouldDirty: true });

    if (nextType === 'MULTIPLE_CHOICE') {
      setValue(
        `questions.${index}.options`,
        [{ label: '' }, { label: '' }, { label: '' }, { label: '' }],
        { shouldDirty: true },
      );
      setValue(`questions.${index}.correctOptionIndex`, -1, {
        shouldDirty: true,
      });
    } else if (nextType === 'TRUE_FALSE') {
      setValue(
        `questions.${index}.options`,
        [{ label: 'Đúng' }, { label: 'Sai' }],
        { shouldDirty: true },
      );
      setValue(`questions.${index}.correctOptionIndex`, 0, {
        shouldDirty: true,
      });
    } else {
      setValue(`questions.${index}.options`, [], { shouldDirty: true });
      setValue(`questions.${index}.correctOptionIndex`, -1, {
        shouldDirty: true,
      });
    }
  };

  const handleSelectCorrectOption = (optionIndex: number) => {
    setValue(`questions.${index}.correctOptionIndex`, optionIndex, {
      shouldDirty: true,
      shouldValidate: true,
    });
  };

  return (
    <section className="rounded-xl border border-border bg-background p-5 sm:p-6">
      {/* Hàng tiêu đề câu hỏi: Chọn loại câu + Di chuyển / Nhân bản / Xóa */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <select
          aria-label={`Loại câu hỏi ${index + 1}`}
          value={questionType}
          onChange={(event) =>
            handleTypeChange(event.target.value as QuizQuestionTypeValue)
          }
          className="h-8 cursor-pointer rounded-full border border-border bg-background px-3.5 text-xs font-medium text-foreground transition-colors hover:border-border-strong focus:border-border-strong focus:outline-none"
        >
          <option value="MULTIPLE_CHOICE">
            Câu {index + 1} · Trắc nghiệm 1 đáp án
          </option>
          <option value="FILL_BLANK">
            Câu {index + 1} · Điền từ vào chỗ trống
          </option>
          <option value="TRUE_FALSE">Câu {index + 1} · Đúng / Sai</option>
        </select>

        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={index === 0}
            onClick={onMoveUp}
            aria-label="Đưa câu hỏi lên trên"
            title="Đưa lên trên"
            className="flex size-8 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-canvas hover:text-foreground disabled:cursor-not-allowed disabled:opacity-35"
          >
            <ArrowUp className="size-4" strokeWidth={1.75} />
          </button>

          <button
            type="button"
            disabled={index === totalQuestions - 1}
            onClick={onMoveDown}
            aria-label="Đưa câu hỏi xuống dưới"
            title="Đưa xuống dưới"
            className="flex size-8 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-canvas hover:text-foreground disabled:cursor-not-allowed disabled:opacity-35"
          >
            <ArrowDown className="size-4" strokeWidth={1.75} />
          </button>

          <button
            type="button"
            onClick={onDuplicate}
            aria-label="Nhân bản câu hỏi"
            title="Nhân bản câu hỏi"
            className="flex size-8 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-canvas hover:text-foreground"
          >
            <Copy className="size-4" strokeWidth={1.75} />
          </button>

          <button
            type="button"
            disabled={totalQuestions <= 1}
            onClick={onRemove}
            aria-label="Xóa câu hỏi"
            title="Xóa câu hỏi"
            className="flex size-8 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-canvas hover:text-destructive disabled:cursor-not-allowed disabled:opacity-35"
          >
            <Trash2 className="size-4" strokeWidth={1.75} />
          </button>
        </div>
      </div>

      {/* Ô nhập nội dung câu hỏi */}
      <div className="mt-4">
        <Input
          type="text"
          placeholder="Nhập nội dung câu hỏi (vd: She ___ in Da Nang since 2020.)"
          aria-invalid={Boolean(errors?.prompt)}
          className="h-11 rounded-lg px-3.5 text-sm"
          {...register(`questions.${index}.prompt`)}
        />
        {errors?.prompt?.message && (
          <p className="mt-1.5 text-xs text-destructive">
            {errors.prompt.message}
          </p>
        )}
      </div>

      {/* Dạng 1: Trắc nghiệm 4 đáp án A / B / C / D */}
      {questionType === 'MULTIPLE_CHOICE' && (
        <div className="mt-4 space-y-2.5">
          {OPTION_LETTERS.map((letter, optIndex) => {
            const isCorrect = correctOptionIndex === optIndex;
            const optionError = errors?.options?.[optIndex]?.label?.message;

            return (
              <div key={letter}>
                <div
                  className={cn(
                    'flex items-center gap-3 rounded-lg border px-3.5 py-2 transition-colors',
                    isCorrect
                      ? 'border-ok/40 bg-ok/5'
                      : 'border-border bg-background focus-within:border-border-strong',
                  )}
                >
                  <button
                    type="button"
                    role="radio"
                    aria-checked={isCorrect}
                    aria-label={`Chọn đáp án ${letter} là đáp án đúng`}
                    onClick={() => handleSelectCorrectOption(optIndex)}
                    className={cn(
                      'flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-full border text-xs font-semibold transition-colors',
                      isCorrect
                        ? 'border-ok bg-ok text-white'
                        : 'border-border-strong bg-background text-muted-foreground hover:border-foreground hover:text-foreground',
                    )}
                  >
                    {isCorrect ? (
                      <Check className="size-3.5" strokeWidth={2.4} />
                    ) : (
                      letter
                    )}
                  </button>

                  <input
                    type="text"
                    placeholder={`Nhập lựa chọn ${letter}...`}
                    className={cn(
                      'h-7 min-w-0 flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none',
                      isCorrect && 'font-medium',
                    )}
                    {...register(
                      `questions.${index}.options.${optIndex}.label`,
                    )}
                  />

                  {isCorrect && (
                    <span className="shrink-0 text-xs font-medium whitespace-nowrap text-ok">
                      Đáp án đúng
                    </span>
                  )}
                </div>

                {optionError && (
                  <p className="mt-1 pl-1 text-xs text-destructive">
                    {optionError}
                  </p>
                )}
              </div>
            );
          })}

          {errors?.correctOptionIndex?.message && (
            <p className="text-xs text-destructive">
              {errors.correctOptionIndex.message}
            </p>
          )}
        </div>
      )}

      {/* Dạng 2: Điền từ vào chỗ trống */}
      {questionType === 'FILL_BLANK' && (
        <div className="mt-4 space-y-1.5">
          <label className="block text-xs font-medium text-muted-foreground">
            Đáp án chấp nhận
          </label>
          <input
            type="text"
            placeholder="Nhập đáp án đúng (ngăn cách nhiều đáp án bằng dấu ;)"
            className="h-11 w-full rounded-lg border border-ok/40 bg-ok/5 px-3.5 text-sm font-medium text-foreground placeholder:font-normal placeholder:text-muted-foreground focus:border-ok focus:outline-none"
            {...register(`questions.${index}.acceptedAnswerText`)}
          />
          {errors?.acceptedAnswerText?.message && (
            <p className="text-xs text-destructive">
              {errors.acceptedAnswerText.message}
            </p>
          )}
        </div>
      )}

      {/* Dạng 3: Đúng / Sai */}
      {questionType === 'TRUE_FALSE' && (
        <div className="mt-4 grid grid-cols-2 gap-3">
          {(['Đúng', 'Sai'] as const).map((label, optIndex) => {
            const isCorrect = correctOptionIndex === optIndex;
            return (
              <button
                key={label}
                type="button"
                role="radio"
                aria-checked={isCorrect}
                onClick={() => handleSelectCorrectOption(optIndex)}
                className={cn(
                  'flex h-11 cursor-pointer items-center justify-between rounded-lg border px-4 text-sm font-medium transition-colors',
                  isCorrect
                    ? 'border-ok/40 bg-ok/5 text-ok'
                    : 'border-border bg-background text-foreground hover:border-border-strong hover:bg-canvas',
                )}
              >
                <span>{label}</span>
                {isCorrect && (
                  <Check className="size-4 text-ok" strokeWidth={2.2} />
                )}
              </button>
            );
          })}
          {errors?.correctOptionIndex?.message && (
            <p className="col-span-2 text-xs text-destructive">
              {errors.correctOptionIndex.message}
            </p>
          )}
        </div>
      )}

      {/* Giải thích đáp án */}
      <div className="mt-5 border-t border-border pt-4">
        <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
          Giải thích đáp án
        </label>
        <textarea
          rows={2}
          placeholder="Nhập lời giải thích giúp người học hiểu rõ vì sao đáp án này đúng (tùy chọn)..."
          className="w-full resize-none rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-border-strong focus:outline-none"
          {...register(`questions.${index}.explanation`)}
        />
        {errors?.explanation?.message && (
          <p className="mt-1 text-xs text-destructive">
            {errors.explanation.message}
          </p>
        )}
      </div>
    </section>
  );
}
