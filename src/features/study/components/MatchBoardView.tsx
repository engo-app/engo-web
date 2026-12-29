import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Flame, RotateCcw, Trophy, X } from 'lucide-react';
import type { CardItem } from '@/features/library/types';
import { cn } from '@/lib/utils';
import {
  buildMatchRound,
  formatMatchTime,
  loadBestMatchTimeMs,
  saveBestMatchTimeMs,
  WRONG_MATCH_PENALTY_MS,
  type MatchTileItem,
} from '../utils/matchEngine';
import { MatchTile, type MatchTileStatus } from './MatchTile';

export interface MatchRoundResult {
  selectedCards: CardItem[];
  wrongCardIds: string[];
  elapsedMs: number;
  wrongCount: number;
  totalPairs: number;
}

interface MatchBoardViewProps {
  setId: string;
  setTitle: string;
  cards: CardItem[];
  sessionStreak?: number | null;
  onRoundComplete?: (result: MatchRoundResult) => void;
}

export function MatchBoardView({
  setId,
  setTitle,
  cards,
  sessionStreak = null,
  onRoundComplete,
}: MatchBoardViewProps) {
  const [roundData, setRoundData] = useState(() => buildMatchRound(cards));
  const [selectedTile, setSelectedTile] = useState<MatchTileItem | null>(null);
  const [matchedCardIds, setMatchedCardIds] = useState<string[]>([]);
  const [wrongTileIds, setWrongTileIds] = useState<string[]>([]);
  const [wrongCardIds, setWrongCardIds] = useState<string[]>([]);
  const [wrongCount, setWrongCount] = useState(0);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [showPenalty, setShowPenalty] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [bestTimeMs, setBestTimeMs] = useState<number | null>(() =>
    loadBestMatchTimeMs(setId),
  );
  const [isNewRecord, setIsNewRecord] = useState(false);

  const startedAtRef = useRef<number>(Date.now());
  const penaltyMsRef = useRef<number>(0);
  const wrongTimerRef = useRef<number | null>(null);

  const totalPairs = roundData.selectedCards.length;
  const matchedPairs = matchedCardIds.length;

  // Đồng hồ đếm xuôi theo mốc thời gian thực (không bị trôi giờ nếu tab lag)
  useEffect(() => {
    if (isCompleted || totalPairs === 0) return;

    const intervalId = window.setInterval(() => {
      setElapsedMs(Date.now() - startedAtRef.current + penaltyMsRef.current);
    }, 100);

    return () => window.clearInterval(intervalId);
  }, [isCompleted, totalPairs]);

  // Dọn timer khi rời trang
  useEffect(() => {
    return () => {
      if (wrongTimerRef.current !== null) {
        window.clearTimeout(wrongTimerRef.current);
      }
    };
  }, []);

  const handleRestart = useCallback(() => {
    if (wrongTimerRef.current !== null) {
      window.clearTimeout(wrongTimerRef.current);
      wrongTimerRef.current = null;
    }
    setRoundData(buildMatchRound(cards));
    setSelectedTile(null);
    setMatchedCardIds([]);
    setWrongTileIds([]);
    setWrongCardIds([]);
    setWrongCount(0);
    setElapsedMs(0);
    setShowPenalty(false);
    setIsCompleted(false);
    setIsNewRecord(false);
    penaltyMsRef.current = 0;
    startedAtRef.current = Date.now();
  }, [cards]);

  const handleSelectTile = (tile: MatchTileItem) => {
    if (isCompleted || matchedCardIds.includes(tile.cardId)) return;

    // Nếu đang hiện hiệu ứng sai của cặp trước mà user bấm nhanh sang ô mới -> xóa hiệu ứng cũ ngay
    if (wrongTileIds.length > 0) {
      if (wrongTimerRef.current !== null) {
        window.clearTimeout(wrongTimerRef.current);
        wrongTimerRef.current = null;
      }
      setWrongTileIds([]);
      setShowPenalty(false);
    }

    // Chưa chọn ô đầu tiên -> chọn ô này
    if (!selectedTile) {
      setSelectedTile(tile);
      return;
    }

    // Bấm lại đúng ô đang chọn -> bỏ chọn
    if (selectedTile.tileId === tile.tileId) {
      setSelectedTile(null);
      return;
    }

    // Kiểm tra ghép cặp: cùng cardId (1 term + 1 definition)
    if (selectedTile.cardId === tile.cardId) {
      const nextMatched = [...matchedCardIds, tile.cardId];
      setMatchedCardIds(nextMatched);
      setSelectedTile(null);

      // Hoàn thành ván khi ghép đủ tất cả các cặp
      if (nextMatched.length >= totalPairs) {
        const finalElapsedMs = Math.max(
          100,
          Date.now() - startedAtRef.current + penaltyMsRef.current,
        );
        setElapsedMs(finalElapsedMs);
        setIsCompleted(true);

        const beatRecord = bestTimeMs === null || finalElapsedMs < bestTimeMs;
        if (beatRecord) {
          saveBestMatchTimeMs(setId, finalElapsedMs);
          setBestTimeMs(finalElapsedMs);
          setIsNewRecord(true);
        }

        onRoundComplete?.({
          selectedCards: roundData.selectedCards,
          wrongCardIds,
          elapsedMs: finalElapsedMs,
          wrongCount,
          totalPairs,
        });
      }
      return;
    }

    // Ghép sai -> cộng phạt +1.0s và nháy đỏ 450ms
    penaltyMsRef.current += WRONG_MATCH_PENALTY_MS;
    const nextWrongCount = wrongCount + 1;
    setWrongCount(nextWrongCount);
    setElapsedMs(Date.now() - startedAtRef.current + penaltyMsRef.current);
    setWrongTileIds([selectedTile.tileId, tile.tileId]);
    setShowPenalty(true);
    setSelectedTile(null);

    const nextWrongCardIds = [...wrongCardIds];
    if (!nextWrongCardIds.includes(selectedTile.cardId)) {
      nextWrongCardIds.push(selectedTile.cardId);
    }
    if (!nextWrongCardIds.includes(tile.cardId)) {
      nextWrongCardIds.push(tile.cardId);
    }
    setWrongCardIds(nextWrongCardIds);

    wrongTimerRef.current = window.setTimeout(() => {
      setWrongTileIds([]);
      setShowPenalty(false);
      wrongTimerRef.current = null;
    }, 450);
  };

  const getTileStatus = (tile: MatchTileItem): MatchTileStatus => {
    if (matchedCardIds.includes(tile.cardId)) return 'matched';
    if (wrongTileIds.includes(tile.tileId)) return 'wrong';
    if (selectedTile?.tileId === tile.tileId) return 'selected';
    return 'idle';
  };

  const totalAttempts = totalPairs + wrongCount;
  const accuracyPercent =
    totalAttempts > 0 ? Math.round((totalPairs / totalAttempts) * 100) : 100;

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-foreground">
      {/* Focus Mode Header chuẩn Figma Frame 11 */}
      <header className="sticky top-0 z-40 h-14 border-b border-border bg-background">
        <div className="mx-auto grid h-full max-w-[1280px] grid-cols-3 items-center gap-3 px-4 sm:px-8">
          {/* Trái: Nút X + Tên bộ thẻ */}
          <div className="flex min-w-0 items-center gap-3">
            <Link
              to={`/sets/${setId}`}
              aria-label="Đóng chế độ ghép thẻ"
              title="Quay lại chi tiết bộ thẻ"
              className="flex size-8 shrink-0 items-center justify-center rounded-full border border-border bg-background text-foreground-soft transition-colors hover:border-border-strong hover:bg-gallery hover:text-foreground"
            >
              <X className="size-4" strokeWidth={1.7} />
            </Link>
            <span className="truncate text-[13px] font-medium tracking-[-0.01em] text-muted-foreground">
              Ghép thẻ · {setTitle}
            </span>
          </div>

          {/* Giữa: Chấm cam + Đồng hồ 00:17.2 */}
          <div className="flex items-center justify-center gap-2">
            <span
              className={cn(
                'size-2 rounded-full bg-brand',
                !isCompleted && 'animate-pulse',
              )}
              aria-hidden="true"
            />
            <span className="font-heading text-lg font-semibold tracking-[-0.02em] text-foreground tabular-nums">
              {formatMatchTime(elapsedMs)}
            </span>
            {showPenalty && (
              <span className="rounded-full bg-destructive/10 px-2 py-0.5 text-[11px] font-semibold text-destructive tabular-nums">
                +1.0s
              </span>
            )}
          </div>

          {/* Phải: Kỷ lục của bạn + Nút chơi lại */}
          <div className="flex items-center justify-end gap-3">
            {bestTimeMs !== null && (
              <span className="hidden text-xs text-muted-foreground tabular-nums sm:inline">
                Kỷ lục của bạn: {formatMatchTime(bestTimeMs)}
              </span>
            )}
            <button
              type="button"
              onClick={handleRestart}
              aria-label="Chơi lại ván mới"
              title="Chơi lại ván mới"
              className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-border bg-background text-foreground-soft transition-colors hover:border-border-strong hover:bg-gallery hover:text-foreground"
            >
              <RotateCcw className="size-4" strokeWidth={1.7} />
            </button>
          </div>
        </div>
      </header>

      {/* Main Board */}
      <main className="flex flex-1 flex-col items-center justify-center px-4 py-8 sm:px-6 sm:py-10">
        {isCompleted ? (
          <section className="w-full max-w-[520px] rounded-2xl border border-border bg-background p-7 text-center shadow-[0_1px_2px_rgba(0,0,0,0.03)] sm:p-9">
            <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-brand-soft text-brand">
              {isNewRecord ? (
                <Trophy className="size-7" strokeWidth={1.8} />
              ) : (
                <CheckCircle2 className="size-7" strokeWidth={1.8} />
              )}
            </div>

            <h1 className="mt-4 font-heading text-2xl font-semibold tracking-[-0.025em] text-foreground">
              {isNewRecord ? 'Kỷ lục mới!' : 'Hoàn thành ghép thẻ!'}
            </h1>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Bạn đã ghép xong{' '}
              <strong className="text-foreground">{totalPairs} cặp</strong>{' '}
              trong{' '}
              <strong className="text-foreground tabular-nums">
                {formatMatchTime(elapsedMs)}
              </strong>
              .
            </p>

            {sessionStreak !== null && sessionStreak > 0 && (
              <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-brand/30 bg-brand-soft px-3.5 py-1 text-xs font-medium text-brand">
                <Flame className="size-3.5 fill-brand" />
                Chuỗi học liên tiếp: {sessionStreak} ngày
              </div>
            )}

            <div className="mt-6 grid grid-cols-3 gap-3 rounded-xl border border-border bg-canvas p-4 tabular-nums">
              <div>
                <p className="font-heading text-xl font-semibold text-foreground">
                  {formatMatchTime(elapsedMs)}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Thời gian
                </p>
              </div>
              <div>
                <p className="font-heading text-xl font-semibold text-ok">
                  {accuracyPercent}%
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Chính xác
                </p>
              </div>
              <div>
                <p className="font-heading text-xl font-semibold text-destructive">
                  {wrongCount}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Lần ghép sai
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={handleRestart}
                className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-brand px-6 text-sm font-medium text-brand-foreground transition-colors hover:bg-brand-hover"
              >
                <RotateCcw className="size-4" />
                Chơi ván mới
              </button>
              <Link
                to={`/sets/${setId}`}
                className="inline-flex h-11 w-full items-center justify-center rounded-full border border-border bg-background px-6 text-sm font-medium text-foreground transition-colors hover:bg-gallery"
              >
                Về chi tiết bộ thẻ
              </Link>
              <Link
                to="/library"
                className="inline-flex h-11 w-full items-center justify-center rounded-full border border-border bg-background px-6 text-sm font-medium text-foreground-soft transition-colors hover:bg-gallery hover:text-foreground"
              >
                Về Thư viện
              </Link>
            </div>
          </section>
        ) : (
          <div className="w-full max-w-[920px] space-y-6">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 md:gap-4">
              {roundData.tiles.map((tile) => (
                <MatchTile
                  key={tile.tileId}
                  tile={tile}
                  status={getTileStatus(tile)}
                  onSelect={handleSelectTile}
                />
              ))}
            </div>

            <p className="text-center text-xs text-muted-foreground tabular-nums">
              Chọn một từ tiếng Anh và nghĩa tiếng Việt tương ứng để ghép cặp ·
              Đã ghép {matchedPairs} / {totalPairs} cặp
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
