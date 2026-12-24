import { Star, Volume2 } from 'lucide-react';
import type { CardItem } from '@/features/library/types';
import { cn } from '@/lib/utils';

interface Flashcard3DProps {
  card: CardItem;
  cefrLevel?: string | null;
  isFlipped: boolean;
  isReversed: boolean;
  isStarred: boolean;
  onFlip: () => void;
  onSpeak: () => void;
  onToggleStar: () => void;
}

export function Flashcard3D({
  card,
  cefrLevel,
  isFlipped,
  isReversed,
  isStarred,
  onFlip,
  onSpeak,
  onToggleStar,
}: Flashcard3DProps) {
  const metaLabel = [card.partOfSpeech, cefrLevel].filter(Boolean).join(' · ');

  const renderCardActions = () => (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation();
          onSpeak();
        }}
        aria-label="Phát âm thuật ngữ"
        title="Nghe phát âm"
        className="flex size-9 cursor-pointer items-center justify-center rounded-full border border-border bg-background text-foreground-soft transition-colors hover:border-border-strong hover:bg-gallery hover:text-foreground"
      >
        <Volume2 className="size-4" strokeWidth={1.7} />
      </button>

      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation();
          onToggleStar();
        }}
        aria-label={isStarred ? 'Bỏ đánh dấu sao' : 'Đánh dấu sao từ vựng'}
        aria-pressed={isStarred}
        title={isStarred ? 'Bỏ đánh dấu sao' : 'Đánh dấu sao'}
        className={cn(
          'flex size-9 cursor-pointer items-center justify-center rounded-full border transition-colors',
          isStarred
            ? 'border-brand/40 bg-brand-soft text-brand'
            : 'border-border bg-background text-foreground-soft hover:border-border-strong hover:bg-gallery hover:text-foreground',
        )}
      >
        <Star
          className={cn('size-4', isStarred && 'fill-brand')}
          strokeWidth={1.7}
        />
      </button>
    </div>
  );

  const renderTermBody = () => (
    <div className="flex flex-1 flex-col items-center justify-center px-4 text-center">
      <h1 className="font-heading text-3xl leading-[1.12] font-semibold tracking-[-0.025em] break-words text-foreground sm:text-[52px]">
        {card.term}
      </h1>
      {card.ipa && (
        <p className="mt-2 font-mono text-[15px] text-muted-foreground">
          {card.ipa}
        </p>
      )}
    </div>
  );

  const renderDefinitionBody = () => (
    <div className="flex flex-1 flex-col items-center justify-center px-4 text-center">
      <p className="font-heading text-2xl leading-snug font-semibold tracking-[-0.02em] break-words text-foreground sm:text-[32px]">
        {card.definition}
      </p>
      {card.exampleSentence && (
        <p className="mt-4 max-w-lg rounded-xl bg-canvas px-4 py-2.5 text-sm leading-relaxed text-foreground-soft italic">
          “{card.exampleSentence}”
        </p>
      )}
      {card.note && (
        <p className="mt-2.5 max-w-lg text-xs text-muted-foreground">
          Ghi chú: {card.note}
        </p>
      )}
    </div>
  );

  return (
    <div className="w-full max-w-[672px]" style={{ perspective: '1200px' }}>
      <div
        role="button"
        tabIndex={0}
        aria-label="Lật thẻ từ vựng"
        onClick={onFlip}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            event.preventDefault();
            onFlip();
          }
        }}
        className="relative h-[360px] w-full cursor-pointer select-none transition-transform duration-500 ease-out focus:outline-none"
        style={{
          transformStyle: 'preserve-3d',
          transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
        }}
      >
        {/* Mặt trước */}
        <div
          className="absolute inset-0 flex flex-col justify-between rounded-2xl border border-border bg-background p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)] sm:p-8"
          style={{ backfaceVisibility: 'hidden' }}
        >
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs text-muted-foreground">
              {isReversed ? 'Định nghĩa' : metaLabel || 'Thuật ngữ'}
            </span>
            {renderCardActions()}
          </div>

          {isReversed ? renderDefinitionBody() : renderTermBody()}

          <p className="text-center text-xs text-faint">
            Chạm vào thẻ hoặc nhấn Space để lật
          </p>
        </div>

        {/* Mặt sau */}
        <div
          className="absolute inset-0 flex flex-col justify-between rounded-2xl border border-border bg-background p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)] sm:p-8"
          style={{
            backfaceVisibility: 'hidden',
            transform: 'rotateY(180deg)',
          }}
        >
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs text-muted-foreground">
              {isReversed ? metaLabel || 'Thuật ngữ' : 'Định nghĩa'}
            </span>
            {renderCardActions()}
          </div>

          {isReversed ? renderTermBody() : renderDefinitionBody()}

          <p className="text-center text-xs text-faint">
            Nhấn ← Chưa thuộc · → Đã thuộc · Space để lật lại
          </p>
        </div>
      </div>
    </div>
  );
}
