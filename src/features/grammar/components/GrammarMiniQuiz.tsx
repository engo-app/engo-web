import { useState } from 'react';
import { Check, RotateCcw, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { GrammarQuizQuestion } from '../data/mockGrammarLessons';

interface GrammarMiniQuizProps {
  questions: GrammarQuizQuestion[];
}

export function GrammarMiniQuiz({ questions }: GrammarMiniQuizProps) {
  const [selectedMap, setSelectedMap] = useState<Record<string, number>>({});

  const answeredCount = Object.keys(selectedMap).length;
  const correctCount = questions.filter(
    (q) => selectedMap[q.id] === q.correctIndex,
  ).length;
  const allAnswered =
    questions.length > 0 && answeredCount === questions.length;

  const handleSelect = (questionId: string, optionIndex: number) => {
    if (selectedMap[questionId] !== undefined) return;
    setSelectedMap((prev) => ({ ...prev, [questionId]: optionIndex }));
  };

  const handleReset = () => {
    setSelectedMap({});
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground tabular-nums">
          Đã làm {answeredCount} / {questions.length} câu
          {answeredCount > 0 && ` · Đúng ${correctCount} câu`}
        </p>

        {answeredCount > 0 && (
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-background px-3.5 text-xs font-medium text-foreground transition-colors hover:bg-canvas"
          >
            <RotateCcw className="size-3.5" strokeWidth={1.8} />
            <span>Làm lại</span>
          </button>
        )}
      </div>

      <div className="space-y-4">
        {questions.map((question, qIndex) => {
          const picked = selectedMap[question.id];
          const isAnswered = picked !== undefined;
          const isCorrect = picked === question.correctIndex;

          return (
            <div
              key={question.id}
              className="rounded-xl border border-border bg-canvas/50 p-4 sm:p-5"
            >
              <p className="text-sm font-medium text-foreground">
                <span className="mr-1.5 text-muted-foreground tabular-nums">
                  Câu {qIndex + 1}.
                </span>
                {question.prompt}
              </p>

              <div className="mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {question.options.map((option, optIndex) => {
                  const isPickedOption = picked === optIndex;
                  const isRightOption = optIndex === question.correctIndex;

                  return (
                    <button
                      key={option}
                      type="button"
                      disabled={isAnswered}
                      onClick={() => handleSelect(question.id, optIndex)}
                      className={cn(
                        'flex items-center justify-between gap-2 rounded-full border px-4 py-2.5 text-left text-[13px] transition-colors',
                        !isAnswered &&
                          'cursor-pointer border-border bg-background text-foreground hover:border-border-strong hover:bg-canvas',
                        isAnswered &&
                          isRightOption &&
                          'border-ok/30 bg-ok/5 font-semibold text-ok',
                        isAnswered &&
                          isPickedOption &&
                          !isRightOption &&
                          'border-destructive/30 bg-destructive/5 text-destructive',
                        isAnswered &&
                          !isRightOption &&
                          !isPickedOption &&
                          'border-border bg-background text-muted-foreground opacity-70',
                      )}
                    >
                      <span>{option}</span>
                      {isAnswered && isRightOption && (
                        <Check
                          className="size-4 shrink-0 text-ok"
                          strokeWidth={2}
                        />
                      )}
                      {isAnswered && isPickedOption && !isRightOption && (
                        <X
                          className="size-4 shrink-0 text-destructive"
                          strokeWidth={2}
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              {isAnswered && (
                <div
                  className={cn(
                    'mt-3.5 rounded-lg border px-3.5 py-2.5 text-xs leading-relaxed',
                    isCorrect
                      ? 'border-ok/30 bg-ok/5 text-foreground'
                      : 'border-destructive/30 bg-destructive/5 text-foreground',
                  )}
                >
                  <span
                    className={cn(
                      'font-semibold',
                      isCorrect ? 'text-ok' : 'text-destructive',
                    )}
                  >
                    {isCorrect ? 'Chính xác: ' : 'Chưa đúng: '}
                  </span>
                  <span>{question.explanation}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {allAnswered && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-background px-5 py-4">
          <div className="text-sm text-foreground tabular-nums">
            Kết quả:{' '}
            <span className="font-semibold">
              {correctCount} / {questions.length} câu đúng
            </span>{' '}
            ({Math.round((correctCount / questions.length) * 100)}%)
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-primary px-4 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            <RotateCcw className="size-3.5" strokeWidth={1.8} />
            <span>Thử lại lần nữa</span>
          </button>
        </div>
      )}
    </div>
  );
}
