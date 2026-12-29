import type { CardItem } from '@/features/library/types';

export type MatchTileKind = 'term' | 'definition';

export interface MatchTileItem {
  tileId: string;
  cardId: string;
  kind: MatchTileKind;
  text: string;
}

export const MAX_MATCH_PAIRS = 6;
export const WRONG_MATCH_PENALTY_MS = 1000;

function shuffleArray<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function buildMatchRound(
  cards: readonly CardItem[],
  maxPairs = MAX_MATCH_PAIRS,
): { selectedCards: CardItem[]; tiles: MatchTileItem[] } {
  const pairCount = Math.min(cards.length, maxPairs);
  const selectedCards = shuffleArray(cards).slice(0, pairCount);

  const tiles: MatchTileItem[] = selectedCards.flatMap((card) => [
    {
      tileId: `${card.id}:term`,
      cardId: card.id,
      kind: 'term',
      text: card.term,
    },
    {
      tileId: `${card.id}:definition`,
      cardId: card.id,
      kind: 'definition',
      text: card.definition,
    },
  ]);

  return {
    selectedCards,
    tiles: shuffleArray(tiles),
  };
}

/**
 * Format mili-giây sang dạng mm:ss.d (VD: 17200 -> "00:17.2") chuẩn Figma Frame 11
 */
export function formatMatchTime(ms: number): string {
  const safeMs = Math.max(0, ms);
  const totalTenths = Math.floor(safeMs / 100);
  const tenths = totalTenths % 10;
  const totalSeconds = Math.floor(totalTenths / 10);
  const seconds = totalSeconds % 60;
  const minutes = Math.floor(totalSeconds / 60);

  const mm = String(minutes).padStart(2, '0');
  const ss = String(seconds).padStart(2, '0');
  return `${mm}:${ss}.${tenths}`;
}

function getBestTimeKey(setId: string): string {
  return `engo:match-best:${setId}`;
}

export function loadBestMatchTimeMs(setId: string): number | null {
  if (typeof window === 'undefined' || !setId) return null;
  try {
    const raw = window.localStorage.getItem(getBestTimeKey(setId));
    if (!raw) return null;
    const parsed = Number(raw);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
  } catch {
    return null;
  }
}

export function saveBestMatchTimeMs(setId: string, ms: number): void {
  if (typeof window === 'undefined' || !setId || ms <= 0) return;
  try {
    window.localStorage.setItem(getBestTimeKey(setId), String(Math.round(ms)));
  } catch {
    // Bỏ qua nếu trình duyệt chặn localStorage
  }
}
