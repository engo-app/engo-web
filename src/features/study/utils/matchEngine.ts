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

export interface MatchBatch {
  cards: CardItem[];
  tiles: MatchTileItem[];
}

function buildTilesForCards(cards: readonly CardItem[]): MatchTileItem[] {
  const tiles: MatchTileItem[] = cards.flatMap((card) => [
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

  return shuffleArray(tiles);
}

/**
 * Chia danh sách từ mục tiêu thành các đợt tối đa 6 cặp (12 ô).
 * Tránh trường hợp đợt cuối bị lẻ đúng 1 cặp (VD: 7 từ -> chia 4 + 3 thay vì 6 + 1).
 */
export function buildMatchSession(
  cards: readonly CardItem[],
  targetCount: number,
  maxPairsPerBatch = MAX_MATCH_PAIRS,
): { sessionCards: CardItem[]; batches: MatchBatch[] } {
  const safeCount = Math.min(cards.length, Math.max(2, targetCount));
  const sessionCards = shuffleArray(cards).slice(0, safeCount);

  const chunks: CardItem[][] = [];
  for (let i = 0; i < sessionCards.length; i += maxPairsPerBatch) {
    chunks.push(sessionCards.slice(i, i + maxPairsPerBatch));
  }

  // Nếu đợt cuối bị lẻ đúng 1 thẻ và có đợt trước đó -> san bớt cho cân đối (VD: 6 + 1 -> 4 + 3)
  if (chunks.length >= 2) {
    const last = chunks[chunks.length - 1];
    const prev = chunks[chunks.length - 2];
    if (last.length === 1 && prev.length >= 4) {
      const moved = prev.splice(prev.length - 2, 2);
      last.unshift(...moved);
    }
  }

  const batches: MatchBatch[] = chunks.map((batchCards) => ({
    cards: batchCards,
    tiles: buildTilesForCards(batchCards),
  }));

  return { sessionCards, batches };
}

export function buildMatchCountPresets(totalCards: number): number[] {
  const candidates = [6, 12, 18, 24, totalCards];
  const unique = Array.from(
    new Set(candidates.filter((n) => n >= 2 && n <= totalCards)),
  );
  return unique.sort((a, b) => a - b);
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

function getBestTimeKey(setId: string, pairCount: number): string {
  return `engo:match-best:${setId}:${pairCount}`;
}

export function loadBestMatchTimeMs(
  setId: string,
  pairCount: number,
): number | null {
  if (typeof window === 'undefined' || !setId) return null;
  try {
    const raw = window.localStorage.getItem(getBestTimeKey(setId, pairCount));
    if (!raw) return null;
    const parsed = Number(raw);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
  } catch {
    return null;
  }
}

export function saveBestMatchTimeMs(
  setId: string,
  pairCount: number,
  ms: number,
): void {
  if (typeof window === 'undefined' || !setId || ms <= 0) return;
  try {
    window.localStorage.setItem(
      getBestTimeKey(setId, pairCount),
      String(Math.round(ms)),
    );
  } catch {
    // Bỏ qua nếu trình duyệt chặn localStorage
  }
}
