import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowRight, Check, Star, Volume2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import {
  isTypingAnswerCorrect,
  splitExampleHighlight,
  type LearnCard,
  type LearnOption,
  type LearnQuestionType,
} from '../utils/learnEngine';

export interface LearnAnswerState {
  isCorrect: boolean;
  selectedOptionId?: string;
  typedAnswer?: string;
}

interface LearnQuestionCardProps {
  card: LearnCard;
  questionType: LearnQuestionType;
  mcqOptions: LearnOption[];
  answerState: LearnAnswerState | null;
  isStarred: boolean;
  ttsSupported: boolean;
  onSpeak: () => void;
  onToggleStar: () => void;
  onSelectMcq: (option: LearnOption) => void;
  onSubmitTyping: (typedValue: string, isCorrect: boolean) => void;
  onNext: () => void;
}

export function LearnQuestionCard({
  card,
  questionType,
  mcqOptions,
  answerState,
  isStarred,
  ttsSupported,
  onSpeak,
  onToggleStar,
  onSelectMcq,
  onSubmitTyping,
  onNext,
}: LearnQuestionCardProps) {
  const [typedInput, setTypedInput] = useState('');
  const [retypeInput, setRetypeInput] = useState('');
  const typingInputRef = useRef<HTMLInputElement>(null);
  const retypeInputRef = useRef<HTMLInputElement>(null);

  const isAnswered = answerState !== null;
  const needsRetype =
    questionType === 'typing' && isAnswered && !answerState.isCorrect;
  const hasRetypedCorrectly =
    needsRetype && isTypingAnswerCorrect(retypeInput, card.term);

  // Reset ô gõ mỗi khi chuyển sang câu hỏi mới
  useEffect(() => {
    setTypedInput('');
    setRetypeInput('');
  }, [card.id, questionType, answerState === null]);

  // Tự động focus vào ô nhập khi ở chế độ gõ từ
  useEffect(() => {
    if (questionType === 'typing' && !isAnswered) {
      typingInputRef.current?.focus();
    } else if (needsRetype) {
      retypeInputRef.current?.focus();
    }
  }, [questionType, isAnswered, needsRetype, card.id]);

  const handleTypingSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isAnswered) return;
    const trimmed = typedInput.trim();
    if (!trimmed) return;
    const correct = isTypingAnswerCorrect(trimmed, card.term);
    onSubmitTyping(trimmed, correct);
  };

  const handleGiveUp = () => {
    if (isAnswered) return;
    onSubmitTyping('', false);
  };

  const handleRetypeSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (hasRetypedCorrectly) {
      onNext();
    }
  };

  const metaParts = [card.ipa, card.partOfSpeech].filter(Boolean);
  const exampleParts = card.exampleSentence
    ? splitExampleHighlight(card.exampleSentence, card.term)
    : [];

  return (
    <section className="w-full rounded-2xl border border-border bg-background p-6 sm:p-9">
      {/* Hàng đầu: nhãn loại câu hỏi + nút Loa & Sao */}
      <div className="flex items-center justify-between gap-3">
        <span className="text-[13px] font-medium tracking-[-0.01em] text-muted-foreground">
          {questionType === 'mcq'
            ? 'Chọn nghĩa đúng'
            : 'Gõ thuật ngữ tiếng Anh'}
        </span>

        <div className="flex items-center gap-2">
          {ttsSupported && (
            <button
              type="button"
              onClick={onSpeak}
              aria-label="Phát âm từ vựng"
              title="Phát âm từ vựng"
              className="flex size-8 cursor-pointer items-center justify-center rounded-full border border-border bg-background text-muted-foreground transition-colors hover:border-border-strong hover:text-foreground"
            >
              <Volume2 className="size-4" strokeWidth={1.75} />
            </button>
          )}

          <button
            type="button"
            onClick={onToggleStar}
            aria-label={isStarred ? 'Bỏ đánh dấu sao' : 'Đánh dấu sao'}
            title={isStarred ? 'Bỏ đánh dấu sao' : 'Đánh dấu sao'}
            className={cn(
              'flex size-8 cursor-pointer items-center justify-center rounded-full border transition-colors',
              isStarred
                ? 'border-brand/40 bg-brand-soft text-brand'
                : 'border-border bg-background text-muted-foreground hover:border-border-strong hover:text-foreground',
            )}
          >
            <Star
              className="size-4"
              strokeWidth={1.75}
              fill={isStarred ? 'currentColor' : 'none'}
            />
          </button>
        </div>
      </div>

      {/* Nội dung câu hỏi */}
      <div className="pt-6">
        {questionType === 'mcq' ? (
          <>
            <h1 className="font-heading text-3xl leading-tight font-semibold tracking-[-0.025em] text-foreground sm:text-[44px] sm:leading-[48px]">
              {card.term}
            </h1>
            {metaParts.length > 0 && (
              <p className="mt-2 text-xs text-muted-foreground">
                {metaParts.join(' · ')}
              </p>
            )}
          </>
        ) : (
          <>
            <h1 className="font-heading text-2xl leading-snug font-semibold tracking-[-0.02em] text-foreground sm:text-[32px]">
              {card.definition}
            </h1>
            {card.partOfSpeech && (
              <p className="mt-2 text-xs text-muted-foreground">
                Loại từ: {card.partOfSpeech}
              </p>
            )}
          </>
        )}
      </div>

      {/* Khu vực trả lời: Trắc nghiệm 4 đáp án HOẶC Gõ từ */}
      {questionType === 'mcq' ? (
        <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {mcqOptions.map((option, index) => {
            const isSelected = answerState?.selectedOptionId === option.id;
            const showCorrect = isAnswered && option.isCorrect;
            const showWrong = isAnswered && isSelected && !option.isCorrect;

            return (
              <button
                key={option.id}
                type="button"
                disabled={isAnswered}
                onClick={() => onSelectMcq(option)}
                className={cn(
                  'flex min-h-[56px] w-full items-center justify-between gap-3 rounded-full border px-4 py-3.5 text-left text-sm transition-colors',
                  !isAnswered &&
                    'cursor-pointer border-border bg-background text-foreground hover:border-border-strong hover:bg-canvas',
                  showCorrect && 'border-ok/30 bg-ok/5 font-semibold text-ok',
                  showWrong &&
                    'border-destructive/30 bg-destructive/5 text-destructive',
                  isAnswered &&
                    !showCorrect &&
                    !showWrong &&
                    'border-border bg-background text-muted-foreground opacity-70',
                )}
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <span
                    className={cn(
                      'flex size-5 shrink-0 items-center justify-center rounded-full border text-[11px] font-medium tabular-nums',
                      showCorrect && 'border-ok/40 text-ok',
                      showWrong && 'border-destructive/40 text-destructive',
                      !showCorrect &&
                        !showWrong &&
                        'border-border text-muted-foreground',
                    )}
                  >
                    {index + 1}
                  </span>
                  <span className="break-words">{option.text}</span>
                </span>

                {showCorrect && (
                  <Check className="size-4 shrink-0 text-ok" strokeWidth={2} />
                )}
                {showWrong && (
                  <X
                    className="size-4 shrink-0 text-destructive"
                    strokeWidth={2}
                  />
                )}
              </button>
            );
          })}
        </div>
      ) : (
        <div className="mt-8 space-y-4">
          {!isAnswered && (
            <form onSubmit={handleTypingSubmit} className="space-y-3">
              <div className="flex flex-col gap-2.5 sm:flex-row">
                <Input
                  ref={typingInputRef}
                  type="text"
                  value={typedInput}
                  onChange={(event) => setTypedInput(event.target.value)}
                  placeholder="Nhập thuật ngữ tiếng Anh..."
                  autoComplete="off"
                  spellCheck={false}
                  className="h-11 flex-1 rounded-full px-4 text-sm"
                />
                <Button
                  type="submit"
                  disabled={!typedInput.trim()}
                  className="h-11 rounded-full px-6"
                >
                  Kiểm tra
                </Button>
              </div>
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Nhấn Enter để kiểm tra nhanh</span>
                <button
                  type="button"
                  onClick={handleGiveUp}
                  className="cursor-pointer font-medium text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
                >
                  Không nhớ từ này
                </button>
              </div>
            </form>
          )}

          {isAnswered && answerState.isCorrect && (
            <div className="flex items-center justify-between gap-3 rounded-xl border border-ok/30 bg-ok/5 px-4 py-3.5 text-sm text-ok">
              <div className="flex items-center gap-2.5">
                <Check className="size-4 shrink-0" strokeWidth={2} />
                <div>
                  <span className="font-semibold">Chính xác!</span>{' '}
                  <span className="font-medium text-foreground">
                    {card.term}
                  </span>
                  {card.ipa && (
                    <span className="ml-2 text-xs text-muted-foreground">
                      {card.ipa}
                    </span>
                  )}
                </div>
              </div>
            </div>
          )}

          {needsRetype && (
            <div className="space-y-3 rounded-xl border border-destructive/30 bg-destructive/5 p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1 text-sm">
                  {answerState.typedAnswer ? (
                    <p className="text-destructive">
                      Bạn đã nhập:{' '}
                      <span className="font-medium line-through">
                        {answerState.typedAnswer}
                      </span>
                    </p>
                  ) : (
                    <p className="text-destructive">
                      Bạn chưa nhớ thuật ngữ này.
                    </p>
                  )}
                  <p className="text-foreground">
                    Đáp án đúng:{' '}
                    <span className="font-heading text-base font-semibold text-ok">
                      {card.term}
                    </span>
                    {card.ipa && (
                      <span className="ml-2 text-xs text-muted-foreground">
                        {card.ipa}
                      </span>
                    )}
                  </p>
                </div>
              </div>

              <form onSubmit={handleRetypeSubmit} className="space-y-2">
                <label
                  htmlFor="learn-retype-input"
                  className="block text-xs font-medium text-foreground-soft"
                >
                  Gõ lại đáp án đúng để ghi nhớ (thẻ sẽ được hỏi lại ở cuối
                  vòng):
                </label>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <Input
                    id="learn-retype-input"
                    ref={retypeInputRef}
                    type="text"
                    value={retypeInput}
                    onChange={(event) => setRetypeInput(event.target.value)}
                    placeholder={`Gõ lại "${card.term}"...`}
                    autoComplete="off"
                    spellCheck={false}
                    className={cn(
                      'h-10 flex-1 rounded-full bg-background px-4 text-sm',
                      hasRetypedCorrectly && 'border-ok focus-visible:ring-ok',
                    )}
                  />
                  {hasRetypedCorrectly && (
                    <span className="inline-flex h-10 items-center gap-1.5 rounded-full border border-ok/30 bg-ok/10 px-3.5 text-xs font-medium text-ok">
                      <Check className="size-3.5" strokeWidth={2} />
                      Khớp rồi!
                    </span>
                  )}
                </div>
              </form>
            </div>
          )}
        </div>
      )}

      {/* Chân thẻ: Câu ví dụ & nút cam Câu tiếp → */}
      {isAnswered && (
        <div className="mt-8 flex flex-col gap-4 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 flex-1 space-y-1">
            {card.exampleSentence ? (
              <>
                <p className="text-sm leading-[22px] text-foreground">
                  <span>Ví dụ: </span>
                  {exampleParts.map((part, idx) =>
                    part.highlight ? (
                      <span key={idx} className="font-semibold">
                        {part.text}
                      </span>
                    ) : (
                      <span key={idx}>{part.text}</span>
                    ),
                  )}
                </p>
                {card.note && (
                  <p className="text-xs leading-[19px] text-muted-foreground">
                    {card.note}
                  </p>
                )}
              </>
            ) : (
              <p className="text-sm text-muted-foreground">
                {answerState.isCorrect
                  ? 'Tuyệt vời! Chuyển sang câu tiếp theo nhé.'
                  : 'Thẻ này đã được đẩy về cuối hàng chờ để hỏi lại.'}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onNext}
            className="inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-brand px-5 text-[13px] font-medium tracking-[-0.01em] text-white transition-colors hover:bg-brand-hover"
          >
            <span>
              {needsRetype && !hasRetypedCorrectly
                ? 'Bỏ qua & tiếp'
                : 'Câu tiếp'}
            </span>
            <ArrowRight className="size-4" strokeWidth={1.8} />
          </button>
        </div>
      )}
    </section>
  );
}
