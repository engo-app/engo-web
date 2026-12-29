import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { MatchTileItem } from '../utils/matchEngine';

export type MatchTileStatus = 'idle' | 'selected' | 'matched' | 'wrong';

interface MatchTileProps {
  tile: MatchTileItem;
  status: MatchTileStatus;
  onSelect: (tile: MatchTileItem, rect: DOMRect) => void;
}

export function MatchTile({ tile, status, onSelect }: MatchTileProps) {
  const isMatched = status === 'matched';
  const isSelected = status === 'selected';
  const isWrong = status === 'wrong';

  return (
    <button
      type="button"
      disabled={isMatched}
      onClick={(event) =>
        onSelect(tile, event.currentTarget.getBoundingClientRect())
      }
      aria-pressed={isSelected}
      className={cn(
        'relative flex min-h-[108px] w-full cursor-pointer items-center justify-center rounded-2xl border px-4 py-5 text-center transition-all duration-150 select-none sm:min-h-[124px] sm:px-5',
        status === 'idle' &&
          'border-border bg-background text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.02)] hover:-translate-y-0.5 hover:border-border-strong hover:bg-canvas/40',
        isSelected &&
          'border-2 border-foreground bg-background text-foreground shadow-sm',
        isMatched &&
          'match-animate-pop cursor-default border-ok/30 bg-[#ecfdf5] text-ok opacity-65 animate-[match-pop_0.48s_cubic-bezier(0.22,1,0.36,1)_forwards]',
        isWrong &&
          'match-animate-shake border-2 border-destructive bg-destructive/5 text-destructive animate-[match-shake_0.36s_ease-in-out]',
      )}
    >
      {isMatched && (
        <span aria-hidden="true" className="absolute top-2.5 right-2.5 text-ok">
          <Check className="size-3.5" strokeWidth={2.4} />
        </span>
      )}

      <span
        className={cn(
          'line-clamp-3 break-words',
          tile.kind === 'term'
            ? 'font-heading text-base font-semibold tracking-[-0.02em] sm:text-lg'
            : 'text-sm leading-snug font-medium sm:text-[15px]',
        )}
      >
        {tile.text}
      </span>
    </button>
  );
}
