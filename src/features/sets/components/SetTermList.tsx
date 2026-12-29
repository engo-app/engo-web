import { useMemo, useState } from 'react';
import { Star, Volume2 } from 'lucide-react';
import { toast } from 'sonner';
import type { CardItem } from '@/features/library/types';
import {
  isSpeechSupported,
  speakText,
  type TtsAccent,
} from '@/features/study/utils/tts';
import { cn } from '@/lib/utils';

type TermFilter = 'all' | 'unmastered' | 'starred';

interface SetTermListProps {
  cards: CardItem[];
  starredMap: Record<string, boolean>;
  accent?: TtsAccent;
  onToggleStar: (cardId: string) => void;
}

export function SetTermList({
  cards,
  starredMap,
  accent = 'US',
  onToggleStar,
}: SetTermListProps) {
  const [filter, setFilter] = useState<TermFilter>('all');

  const unmasteredCount = useMemo(
    () => cards.filter((card) => card.progressStatus !== 'MASTERED').length,
    [cards],
  );

  const starredCount = useMemo(
    () => cards.filter((card) => Boolean(starredMap[card.id])).length,
    [cards, starredMap],
  );

  const visibleCards = useMemo(() => {
    if (filter === 'unmastered') {
      return cards.filter((card) => card.progressStatus !== 'MASTERED');
    }
    if (filter === 'starred') {
      return cards.filter((card) => Boolean(starredMap[card.id]));
    }
    return cards;
  }, [cards, filter, starredMap]);

  const handleSpeak = (term: string) => {
    if (!isSpeechSupported()) {
      toast.info('Trình duyệt của bạn chưa hỗ trợ đọc phát âm TTS.');
      return;
    }
    speakText(term, accent);
  };

  return (
    <section aria-label="Danh sách thuật ngữ" className="space-y-4">
      {/* Header + Filter pills */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="font-heading text-lg font-semibold tracking-[-0.02em] text-foreground">
          Danh sách thuật ngữ ({cards.length})
        </h2>

        <div className="inline-flex w-fit flex-wrap items-center rounded-full bg-track-pill p-1">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={cn(
              'cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors tabular-nums',
              filter === 'all'
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            Tất cả ({cards.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter('unmastered')}
            className={cn(
              'cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors tabular-nums',
              filter === 'unmastered'
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            Chưa thuộc ({unmasteredCount})
          </button>
          <button
            type="button"
            onClick={() => setFilter('starred')}
            className={cn(
              'cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors tabular-nums',
              filter === 'starred'
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            Đánh dấu sao ({starredCount})
          </button>
        </div>
      </div>

      {/* Danh sách thẻ */}
      {visibleCards.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-background px-6 py-12 text-center">
          <p className="text-sm font-medium text-foreground">
            {filter === 'starred'
              ? 'Bạn chưa đánh dấu sao thuật ngữ nào.'
              : filter === 'unmastered'
                ? 'Tuyệt vời! Bạn đã thuộc hết tất cả thuật ngữ trong bộ thẻ này.'
                : 'Bộ thẻ này chưa có thuật ngữ nào.'}
          </p>
          {filter === 'starred' && (
            <p className="mt-1 text-xs text-muted-foreground">
              Bấm biểu tượng ngôi sao ở mỗi từ để lưu lại các từ cần chú ý.
            </p>
          )}
        </div>
      ) : (
        <div className="divide-y divide-border rounded-2xl border border-border bg-background shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
          {visibleCards.map((card) => {
            const isStarred = Boolean(starredMap[card.id]);
            const meta = [card.ipa, card.partOfSpeech]
              .filter(Boolean)
              .join(' · ');

            return (
              <div
                key={card.id}
                className="grid grid-cols-1 gap-3 px-5 py-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_auto] sm:items-center sm:gap-6 sm:px-6"
              >
                {/* Cột 1: Thuật ngữ + IPA/Từ loại */}
                <div className="min-w-0">
                  <p className="font-heading text-base font-semibold tracking-[-0.015em] break-words text-foreground">
                    {card.term}
                  </p>
                  {meta && (
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {meta}
                    </p>
                  )}
                </div>

                {/* Cột 2: Nghĩa + Câu ví dụ */}
                <div className="min-w-0">
                  <p className="text-sm font-medium break-words text-foreground">
                    {card.definition}
                  </p>
                  {card.exampleSentence && (
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      {card.exampleSentence}
                    </p>
                  )}
                </div>

                {/* Cột 3: Nút Loa + Nút Sao */}
                <div className="flex shrink-0 items-center justify-end gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleSpeak(card.term)}
                    aria-label={`Phát âm ${card.term}`}
                    title="Nghe phát âm"
                    className="flex size-8 cursor-pointer items-center justify-center rounded-full text-foreground-soft transition-colors hover:bg-gallery hover:text-foreground"
                  >
                    <Volume2 className="size-4" strokeWidth={1.7} />
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleStar(card.id)}
                    aria-label={
                      isStarred ? 'Bỏ đánh dấu sao' : 'Đánh dấu sao thuật ngữ'
                    }
                    aria-pressed={isStarred}
                    title={isStarred ? 'Bỏ đánh dấu sao' : 'Đánh dấu sao'}
                    className={cn(
                      'flex size-8 cursor-pointer items-center justify-center rounded-full transition-colors',
                      isStarred
                        ? 'bg-brand-soft text-brand'
                        : 'text-foreground-soft hover:bg-gallery hover:text-foreground',
                    )}
                  >
                    <Star
                      className={cn('size-4', isStarred && 'fill-brand')}
                      strokeWidth={1.7}
                    />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
