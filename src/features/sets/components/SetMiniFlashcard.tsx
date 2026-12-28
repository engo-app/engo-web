import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Volume2 } from 'lucide-react';
import { toast } from 'sonner';
import type { CardItem } from '@/features/library/types';
import {
  isSpeechSupported,
  speakText,
  stopSpeaking,
  type TtsAccent,
} from '@/features/study/utils/tts';

interface SetMiniFlashcardProps {
  cards: CardItem[];
  accent?: TtsAccent;
}

export function SetMiniFlashcard({
  cards,
  accent = 'US',
}: SetMiniFlashcardProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  if (cards.length === 0) {
    return null;
  }

  const safeIndex = Math.min(currentIndex, cards.length - 1);
  const currentCard = cards[safeIndex];
  const meta = [currentCard.ipa, currentCard.partOfSpeech]
    .filter(Boolean)
    .join(' · ');

  const handlePrev = () => {
    if (safeIndex <= 0) return;
    stopSpeaking();
    setCurrentIndex(safeIndex - 1);
    setIsFlipped(false);
  };

  const handleNext = () => {
    if (safeIndex >= cards.length - 1) return;
    stopSpeaking();
    setCurrentIndex(safeIndex + 1);
    setIsFlipped(false);
  };

  const handleSpeak = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    if (!isSpeechSupported()) {
      toast.info('Trình duyệt của bạn chưa hỗ trợ đọc phát âm TTS.');
      return;
    }
    speakText(currentCard.term, accent);
  };

  return (
    <section
      aria-label="Xem nhanh thẻ từ vựng"
      className="relative flex min-h-[260px] w-full flex-col justify-between rounded-2xl border border-border bg-background p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)] sm:min-h-[300px] sm:p-8"
    >
      {/* Nút loa góc trên phải */}
      <div className="flex items-center justify-between">
        <span className="text-xs text-faint">
          {isFlipped ? 'Nghĩa tiếng Việt' : 'Thuật ngữ'}
        </span>
        <button
          type="button"
          onClick={handleSpeak}
          aria-label="Phát âm từ vựng"
          title="Nghe phát âm"
          className="flex size-8 cursor-pointer items-center justify-center rounded-full border border-border bg-background text-foreground-soft transition-colors hover:border-border-strong hover:bg-gallery hover:text-foreground"
        >
          <Volume2 className="size-4" strokeWidth={1.7} />
        </button>
      </div>

      {/* Khu vực nội dung thẻ (bấm để lật) */}
      <button
        type="button"
        onClick={() => setIsFlipped((prev) => !prev)}
        className="my-4 flex flex-1 cursor-pointer flex-col items-center justify-center px-2 text-center focus:outline-none"
      >
        {isFlipped ? (
          <>
            <p className="font-heading text-2xl leading-snug font-semibold tracking-[-0.025em] break-words text-foreground sm:text-3xl">
              {currentCard.definition}
            </p>
            {currentCard.exampleSentence && (
              <p className="mt-3 max-w-[540px] text-sm leading-relaxed text-muted-foreground">
                “{currentCard.exampleSentence}”
              </p>
            )}
            <span className="mt-4 text-[11px] text-faint">
              Nhấn vào thẻ để quay lại từ vựng
            </span>
          </>
        ) : (
          <>
            <h2 className="font-heading text-3xl leading-tight font-semibold tracking-[-0.03em] break-words text-foreground sm:text-[42px]">
              {currentCard.term}
            </h2>
            {meta && (
              <p className="mt-2 text-sm text-muted-foreground">{meta}</p>
            )}
            <span className="mt-4 text-[11px] text-faint">
              Nhấn vào thẻ để xem nghĩa
            </span>
          </>
        )}
      </button>

      {/* Điều hướng < 1 / N > */}
      <div className="flex items-center justify-center gap-4">
        <button
          type="button"
          disabled={safeIndex === 0}
          onClick={handlePrev}
          aria-label="Thẻ trước"
          className="flex size-8 cursor-pointer items-center justify-center rounded-full border border-border bg-background text-foreground-soft transition-colors hover:border-border-strong hover:bg-gallery hover:text-foreground disabled:cursor-not-allowed disabled:opacity-35"
        >
          <ChevronLeft className="size-4" strokeWidth={1.8} />
        </button>

        <span className="min-w-[52px] text-center text-xs font-medium text-muted-foreground tabular-nums">
          {safeIndex + 1} / {cards.length}
        </span>

        <button
          type="button"
          disabled={safeIndex >= cards.length - 1}
          onClick={handleNext}
          aria-label="Thẻ tiếp theo"
          className="flex size-8 cursor-pointer items-center justify-center rounded-full border border-border bg-background text-foreground-soft transition-colors hover:border-border-strong hover:bg-gallery hover:text-foreground disabled:cursor-not-allowed disabled:opacity-35"
        >
          <ChevronRight className="size-4" strokeWidth={1.8} />
        </button>
      </div>
    </section>
  );
}
