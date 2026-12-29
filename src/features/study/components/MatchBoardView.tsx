import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  CheckCircle2,
  Flame,
  LayoutGrid,
  Play,
  RotateCcw,
  SlidersHorizontal,
  Trophy,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { CardItem } from '@/features/library/types';
import { cn } from '@/lib/utils';
import {
  buildMatchCountPresets,
  buildMatchSession,
  formatMatchTime,
  loadBestMatchTimeMs,
  MAX_MATCH_PAIRS,
  saveBestMatchTimeMs,
  WRONG_MATCH_PENALTY_MS,
  type MatchTileItem,
} from '../utils/matchEngine';
import {
  loadMatchSoundEnabled,
  playMatchComplete,
  playMatchSuccess,
  playMatchWrong,
  saveMatchSoundEnabled,
} from '../utils/matchSound';
import { MatchFlyingChip, type FlyingChipData } from './MatchFlyingChip';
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

type MatchPhase = 'setup' | 'playing' | 'completed';

const APPLE_EASE = [0.22, 1, 0.36, 1] as const;

export function MatchBoardView({
  setId,
  setTitle,
  cards,
  sessionStreak = null,
  onRoundComplete,
}: MatchBoardViewProps) {
  const isLargeSet = cards.length > MAX_MATCH_PAIRS;
  const presets = useMemo(
    () => buildMatchCountPresets(cards.length),
    [cards.length],
  );
  const defaultTargetCount = isLargeSet
    ? Math.min(12, cards.length)
    : cards.length;

  const [phase, setPhase] = useState<MatchPhase>(() =>
    isLargeSet ? 'setup' : 'playing',
  );
  const [targetCount, setTargetCount] = useState<number>(defaultTargetCount);
  const [customCountInput, setCustomCountInput] = useState<string>(
    String(defaultTargetCount),
  );

  const [sessionData, setSessionData] = useState(() =>
    buildMatchSession(cards, defaultTargetCount),
  );
  const [batchIndex, setBatchIndex] = useState(0);
  const [selectedTile, setSelectedTile] = useState<MatchTileItem | null>(null);
  const [matchedInBatchIds, setMatchedInBatchIds] = useState<string[]>([]);
  const [matchedHistory, setMatchedHistory] = useState<CardItem[]>([]);
  const [wrongTileIds, setWrongTileIds] = useState<string[]>([]);
  const [wrongCardIds, setWrongCardIds] = useState<string[]>([]);
  const [wrongCount, setWrongCount] = useState(0);
  const [combo, setCombo] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() =>
    loadMatchSoundEnabled(),
  );
  const [elapsedMs, setElapsedMs] = useState(0);
  const [showPenalty, setShowPenalty] = useState(false);
  const [bestTimeMs, setBestTimeMs] = useState<number | null>(() =>
    loadBestMatchTimeMs(setId, defaultTargetCount),
  );
  const [isNewRecord, setIsNewRecord] = useState(false);

  // Hiệu ứng bay vòng cung kiểu Apple / TikTok Add-to-Cart sang khay "Đã ghép"
  const [flyingChips, setFlyingChips] = useState<FlyingChipData[]>([]);
  const [trayPulse, setTrayPulse] = useState(false);

  const startedAtRef = useRef<number>(Date.now());
  const penaltyMsRef = useRef<number>(0);
  const isFinishingRef = useRef<boolean>(false);
  const wrongTimerRef = useRef<number | null>(null);
  const batchTimerRef = useRef<number | null>(null);
  const trayPulseTimerRef = useRef<number | null>(null);
  const desktopTrayRef = useRef<HTMLDivElement>(null);
  const mobileTrayRef = useRef<HTMLDivElement>(null);

  const cardById = useMemo(
    () => new Map(cards.map((card) => [card.id, card])),
    [cards],
  );

  const currentBatch =
    sessionData.batches[batchIndex] ?? sessionData.batches[0];
  const totalSessionPairs = sessionData.sessionCards.length;
  const totalBatches = sessionData.batches.length;
  const matchedInBatch = matchedInBatchIds.length;
  const matchedTotal = matchedHistory.length;

  const clearAllTimers = useCallback(() => {
    if (wrongTimerRef.current !== null) {
      window.clearTimeout(wrongTimerRef.current);
      wrongTimerRef.current = null;
    }
    if (batchTimerRef.current !== null) {
      window.clearTimeout(batchTimerRef.current);
      batchTimerRef.current = null;
    }
    if (trayPulseTimerRef.current !== null) {
      window.clearTimeout(trayPulseTimerRef.current);
      trayPulseTimerRef.current = null;
    }
  }, []);

  // Đồng hồ đếm xuôi theo thời gian thực khi đang chơi (dừng ngay khi ghép xong cặp cuối)
  useEffect(() => {
    if (phase !== 'playing' || totalSessionPairs === 0) return;

    const intervalId = window.setInterval(() => {
      if (isFinishingRef.current) return;
      setElapsedMs(Date.now() - startedAtRef.current + penaltyMsRef.current);
    }, 100);

    return () => window.clearInterval(intervalId);
  }, [phase, totalSessionPairs]);

  useEffect(() => clearAllTimers, [clearAllTimers]);

  const startNewSession = useCallback(
    (count: number) => {
      clearAllTimers();
      const clampedCount = Math.min(cards.length, Math.max(2, count));
      setTargetCount(clampedCount);
      setCustomCountInput(String(clampedCount));
      setSessionData(buildMatchSession(cards, clampedCount));
      setBatchIndex(0);
      setSelectedTile(null);
      setMatchedInBatchIds([]);
      setMatchedHistory([]);
      setWrongTileIds([]);
      setWrongCardIds([]);
      setWrongCount(0);
      setCombo(0);
      setElapsedMs(0);
      setShowPenalty(false);
      setFlyingChips([]);
      setTrayPulse(false);
      setIsNewRecord(false);
      setBestTimeMs(loadBestMatchTimeMs(setId, clampedCount));
      penaltyMsRef.current = 0;
      isFinishingRef.current = false;
      startedAtRef.current = Date.now();
      setPhase('playing');
    },
    [cards, setId, clearAllTimers],
  );

  const handleOpenSetup = useCallback(() => {
    clearAllTimers();
    isFinishingRef.current = false;
    setFlyingChips([]);
    setSelectedTile(null);
    setWrongTileIds([]);
    setShowPenalty(false);
    setBestTimeMs(loadBestMatchTimeMs(setId, targetCount));
    setPhase('setup');
  }, [clearAllTimers, setId, targetCount]);

  const handleSelectPreset = (count: number) => {
    setTargetCount(count);
    setCustomCountInput(String(count));
    setBestTimeMs(loadBestMatchTimeMs(setId, count));
  };

  const handleCustomInputChange = (value: string) => {
    setCustomCountInput(value);
    const parsed = Number.parseInt(value, 10);
    if (Number.isFinite(parsed) && parsed >= 2 && parsed <= cards.length) {
      setTargetCount(parsed);
      setBestTimeMs(loadBestMatchTimeMs(setId, parsed));
    }
  };

  const launchFlyingChip = useCallback(
    (card: CardItem, originRect: DOMRect) => {
      const desktopRect = desktopTrayRef.current?.getBoundingClientRect();
      const mobileRect = mobileTrayRef.current?.getBoundingClientRect();
      const targetRect =
        desktopRect && desktopRect.width > 0
          ? desktopRect
          : mobileRect && mobileRect.width > 0
            ? mobileRect
            : null;

      if (!targetRect) {
        setMatchedHistory((prev) =>
          prev.some((c) => c.id === card.id) ? prev : [card, ...prev],
        );
        return;
      }

      const chipId = `${card.id}-${Date.now()}`;
      setFlyingChips((prev) => [
        ...prev,
        {
          id: chipId,
          term: card.term,
          definition: card.definition,
          startX: originRect.left + originRect.width / 2,
          startY: originRect.top + originRect.height / 2,
          targetX: targetRect.left + targetRect.width / 2,
          targetY: targetRect.top + Math.min(28, targetRect.height / 2),
        },
      ]);

      // Đưa thẻ vào đầu danh sách đúng khoảnh khắc thẻ bay đáp tới khay (760ms / 920ms)
      window.setTimeout(() => {
        setMatchedHistory((prev) =>
          prev.some((c) => c.id === card.id) ? prev : [card, ...prev],
        );
        setTrayPulse(true);
        if (trayPulseTimerRef.current !== null) {
          window.clearTimeout(trayPulseTimerRef.current);
        }
        trayPulseTimerRef.current = window.setTimeout(() => {
          setTrayPulse(false);
          trayPulseTimerRef.current = null;
        }, 380);
      }, 760);
    },
    [],
  );

  const handleChipArrive = useCallback((chipId: string) => {
    setFlyingChips((prev) => prev.filter((item) => item.id !== chipId));
  }, []);

  const handleSelectTile = (tile: MatchTileItem, rect: DOMRect) => {
    if (
      phase !== 'playing' ||
      !currentBatch ||
      matchedInBatchIds.includes(tile.cardId)
    ) {
      return;
    }

    // Xóa hiệu ứng sai cũ ngay nếu user bấm nhanh sang ô mới
    if (wrongTileIds.length > 0) {
      if (wrongTimerRef.current !== null) {
        window.clearTimeout(wrongTimerRef.current);
        wrongTimerRef.current = null;
      }
      setWrongTileIds([]);
      setShowPenalty(false);
    }

    if (!selectedTile) {
      setSelectedTile(tile);
      return;
    }

    if (selectedTile.tileId === tile.tileId) {
      setSelectedTile(null);
      return;
    }

    // Ghép ĐÚNG
    if (selectedTile.cardId === tile.cardId) {
      const nextMatchedInBatch = [...matchedInBatchIds, tile.cardId];
      const nextCombo = combo + 1;
      setMatchedInBatchIds(nextMatchedInBatch);
      setCombo(nextCombo);
      setSelectedTile(null);

      const matchedCard = cardById.get(tile.cardId);
      if (matchedCard) {
        launchFlyingChip(matchedCard, rect);
      }

      const batchFinished =
        nextMatchedInBatch.length >= currentBatch.cards.length;
      const isLastBatch = batchIndex >= totalBatches - 1;

      if (batchFinished && isLastBatch) {
        isFinishingRef.current = true;
        const finalElapsedMs = Math.max(
          100,
          Date.now() - startedAtRef.current + penaltyMsRef.current,
        );
        setElapsedMs(finalElapsedMs);

        if (soundEnabled) {
          playMatchComplete();
        }

        const beatRecord = bestTimeMs === null || finalElapsedMs < bestTimeMs;
        if (beatRecord) {
          saveBestMatchTimeMs(setId, totalSessionPairs, finalElapsedMs);
          setBestTimeMs(finalElapsedMs);
          setIsNewRecord(true);
        }

        onRoundComplete?.({
          selectedCards: sessionData.sessionCards,
          wrongCardIds,
          elapsedMs: finalElapsedMs,
          wrongCount,
          totalPairs: totalSessionPairs,
        });

        // Chờ thẻ cuối bay trọn vòng cung vào khay rồi mới chuyển sang màn Tổng kết
        batchTimerRef.current = window.setTimeout(() => {
          setPhase('completed');
          batchTimerRef.current = null;
        }, 1020);
      } else if (batchFinished) {
        if (soundEnabled) {
          playMatchSuccess(nextCombo);
        }
        // Chờ thẻ cuối đáp khay rõ ràng rồi trượt mượt sang đợt tiếp theo
        batchTimerRef.current = window.setTimeout(() => {
          setBatchIndex((prev) => prev + 1);
          setMatchedInBatchIds([]);
          setSelectedTile(null);
          batchTimerRef.current = null;
        }, 980);
      } else if (soundEnabled) {
        playMatchSuccess(nextCombo);
      }
      return;
    }

    // Ghép SAI -> cộng phạt +1.0s, reset combo, rung đỏ 450ms
    if (soundEnabled) {
      playMatchWrong();
    }
    penaltyMsRef.current += WRONG_MATCH_PENALTY_MS;
    setWrongCount((prev) => prev + 1);
    setCombo(0);
    setElapsedMs(Date.now() - startedAtRef.current + penaltyMsRef.current);
    setWrongTileIds([selectedTile.tileId, tile.tileId]);
    setShowPenalty(true);
    setSelectedTile(null);

    const nextWrongCardIds = wrongCardIds.includes(selectedTile.cardId)
      ? wrongCardIds
      : [...wrongCardIds, selectedTile.cardId];
    setWrongCardIds(nextWrongCardIds);

    wrongTimerRef.current = window.setTimeout(() => {
      setWrongTileIds([]);
      setShowPenalty(false);
      wrongTimerRef.current = null;
    }, 450);
  };

  const handleToggleSound = () => {
    setSoundEnabled((prev) => {
      const next = !prev;
      saveMatchSoundEnabled(next);
      return next;
    });
  };

  const getTileStatus = (tile: MatchTileItem): MatchTileStatus => {
    if (matchedInBatchIds.includes(tile.cardId)) return 'matched';
    if (wrongTileIds.includes(tile.tileId)) return 'wrong';
    if (selectedTile?.tileId === tile.tileId) return 'selected';
    return 'idle';
  };

  const totalAttempts = totalSessionPairs + wrongCount;
  const accuracyPercent =
    totalAttempts > 0
      ? Math.round((totalSessionPairs / totalAttempts) * 100)
      : 100;
  const trayProgressPercent =
    totalSessionPairs > 0
      ? Math.round((matchedTotal / totalSessionPairs) * 100)
      : 0;
  const previewBatchCount = Math.ceil(targetCount / MAX_MATCH_PAIRS);

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-foreground">
      {/* Các thẻ mini đang bay vòng cung vào khay "Đã ghép" */}
      {flyingChips.map((chip) => (
        <MatchFlyingChip
          key={chip.id}
          chip={chip}
          onArrive={handleChipArrive}
        />
      ))}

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

          {/* Giữa: Đồng hồ 00:17.2 + Badge +1.0s hoặc Combo ×N */}
          <div className="flex items-center justify-center gap-2">
            {phase === 'setup' ? (
              <span className="text-xs font-medium text-muted-foreground">
                Thiết lập ván chơi
              </span>
            ) : (
              <>
                <span
                  className={cn(
                    'size-2 rounded-full bg-brand',
                    phase === 'playing' && 'animate-pulse',
                  )}
                  aria-hidden="true"
                />
                <span className="font-heading text-lg font-semibold tracking-[-0.02em] text-foreground tabular-nums">
                  {formatMatchTime(elapsedMs)}
                </span>
                <AnimatePresence mode="popLayout">
                  {showPenalty ? (
                    <motion.span
                      key="penalty"
                      initial={{ opacity: 0, scale: 0.85, y: 2 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.85 }}
                      transition={{ duration: 0.16 }}
                      className="rounded-full bg-destructive/10 px-2 py-0.5 text-[11px] font-semibold text-destructive tabular-nums"
                    >
                      +1.0s
                    </motion.span>
                  ) : (
                    combo >= 2 &&
                    phase === 'playing' && (
                      <motion.span
                        key={`combo-${combo}`}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        transition={{
                          type: 'spring',
                          stiffness: 500,
                          damping: 26,
                        }}
                        className="inline-flex items-center gap-1 rounded-full border border-brand/30 bg-brand-soft px-2 py-0.5 text-[11px] font-semibold text-brand tabular-nums"
                      >
                        <Flame className="size-3 fill-brand" />×{combo}
                      </motion.span>
                    )
                  )}
                </AnimatePresence>
              </>
            )}
          </div>

          {/* Phải: Kỷ lục + Đổi số từ + Âm thanh + Chơi lại */}
          <div className="flex items-center justify-end gap-2 sm:gap-2.5">
            {bestTimeMs !== null && (
              <span className="hidden text-xs text-muted-foreground tabular-nums md:inline">
                Kỷ lục ({targetCount} từ): {formatMatchTime(bestTimeMs)}
              </span>
            )}
            {isLargeSet && phase !== 'setup' && (
              <button
                type="button"
                onClick={handleOpenSetup}
                aria-label="Đổi số lượng từ"
                title="Đổi số lượng từ"
                className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-border bg-background text-foreground-soft transition-colors hover:border-border-strong hover:bg-gallery hover:text-foreground"
              >
                <SlidersHorizontal className="size-3.5" strokeWidth={1.7} />
              </button>
            )}
            <button
              type="button"
              onClick={handleToggleSound}
              aria-label={soundEnabled ? 'Tắt âm thanh' : 'Bật âm thanh'}
              title={soundEnabled ? 'Tắt âm thanh' : 'Bật âm thanh'}
              aria-pressed={soundEnabled}
              className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-border bg-background text-foreground-soft transition-colors hover:border-border-strong hover:bg-gallery hover:text-foreground"
            >
              {soundEnabled ? (
                <Volume2 className="size-4" strokeWidth={1.7} />
              ) : (
                <VolumeX className="size-4" strokeWidth={1.7} />
              )}
            </button>
            {phase !== 'setup' && (
              <button
                type="button"
                onClick={() => startNewSession(targetCount)}
                aria-label="Chơi lại ván mới"
                title="Chơi lại ván mới"
                className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-border bg-background text-foreground-soft transition-colors hover:border-border-strong hover:bg-gallery hover:text-foreground"
              >
                <RotateCcw className="size-4" strokeWidth={1.7} />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content với chuyển cảnh mượt giữa Setup / Playing / Completed */}
      <main
        className={cn(
          'flex flex-1 flex-col items-center justify-center px-4 py-6 sm:px-6 sm:py-10',
          phase === 'playing' && 'lg:pr-[308px] 2xl:pr-6',
        )}
      >
        <AnimatePresence mode="wait">
          {phase === 'setup' && (
            <motion.section
              key="setup"
              initial={{ opacity: 0, y: 14, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.98 }}
              transition={{ duration: 0.28, ease: APPLE_EASE }}
              className="w-full max-w-[500px] rounded-2xl border border-border bg-background p-7 shadow-[0_1px_2px_rgba(0,0,0,0.03)] sm:p-9"
            >
              <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-brand-soft text-brand">
                <LayoutGrid className="size-6" strokeWidth={1.8} />
              </div>

              <div className="mt-4 text-center">
                <h1 className="font-heading text-2xl font-semibold tracking-[-0.025em] text-foreground">
                  Chọn số từ muốn ghép
                </h1>
                <p className="mt-1.5 text-sm text-muted-foreground">
                  Bộ thẻ có{' '}
                  <strong className="font-medium text-foreground">
                    {cards.length} từ
                  </strong>
                  . Mỗi màn hiển thị tối đa 6 cặp rồi tự chuyển đợt mượt mà.
                </p>
              </div>

              {/* Các mức chọn nhanh */}
              <div className="mt-6 flex flex-wrap justify-center gap-2">
                {presets.map((count) => {
                  const isActive = targetCount === count;
                  return (
                    <button
                      key={count}
                      type="button"
                      onClick={() => handleSelectPreset(count)}
                      className={cn(
                        'h-10 cursor-pointer rounded-full border px-4 text-sm font-medium transition-all tabular-nums',
                        isActive
                          ? 'border-foreground bg-primary text-primary-foreground shadow-xs'
                          : 'border-border bg-background text-foreground-soft hover:border-border-strong hover:bg-gallery hover:text-foreground',
                      )}
                    >
                      {count === cards.length
                        ? `Tất cả (${count})`
                        : `${count} từ`}
                    </button>
                  );
                })}
              </div>

              {/* Ô nhập số tùy chỉnh */}
              <div className="mt-5 flex items-center justify-between gap-3 rounded-xl border border-border bg-canvas px-4 py-3">
                <div className="text-xs">
                  <label
                    htmlFor="match-custom-count"
                    className="font-medium text-foreground"
                  >
                    Số từ tùy chỉnh
                  </label>
                  <p className="mt-0.5 text-muted-foreground tabular-nums">
                    {previewBatchCount} đợt ghép · từ 2 đến {cards.length} từ
                  </p>
                </div>
                <input
                  id="match-custom-count"
                  type="number"
                  min={2}
                  max={cards.length}
                  value={customCountInput}
                  onChange={(event) =>
                    handleCustomInputChange(event.target.value)
                  }
                  onBlur={() => setCustomCountInput(String(targetCount))}
                  className="h-9 w-20 rounded-lg border border-input bg-background px-2.5 text-center text-sm font-semibold text-foreground tabular-nums focus:border-ring focus:outline-none"
                />
              </div>

              {bestTimeMs !== null && (
                <p className="mt-4 text-center text-xs text-muted-foreground tabular-nums">
                  Kỷ lục hiện tại cho {targetCount} từ:{' '}
                  <strong className="font-medium text-foreground">
                    {formatMatchTime(bestTimeMs)}
                  </strong>
                </p>
              )}

              <button
                type="button"
                onClick={() => startNewSession(targetCount)}
                className="mt-6 inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-brand px-6 text-sm font-medium text-brand-foreground transition-colors hover:bg-brand-hover"
              >
                <Play className="size-4 fill-current" />
                Bắt đầu ghép ({targetCount} từ)
              </button>
            </motion.section>
          )}

          {phase === 'completed' && (
            <motion.section
              key="completed"
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.98 }}
              transition={{ duration: 0.34, ease: APPLE_EASE }}
              className="w-full max-w-[520px] rounded-2xl border border-border bg-background p-7 text-center shadow-[0_1px_2px_rgba(0,0,0,0.03)] sm:p-9"
            >
              <motion.div
                initial={{ scale: 0.7, rotate: -8 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{
                  type: 'spring',
                  stiffness: 380,
                  damping: 20,
                  delay: 0.08,
                }}
                className="mx-auto flex size-14 items-center justify-center rounded-full bg-brand-soft text-brand"
              >
                {isNewRecord ? (
                  <Trophy className="size-7" strokeWidth={1.8} />
                ) : (
                  <CheckCircle2 className="size-7" strokeWidth={1.8} />
                )}
              </motion.div>

              <h1 className="mt-4 font-heading text-2xl font-semibold tracking-[-0.025em] text-foreground">
                {isNewRecord ? 'Kỷ lục mới!' : 'Hoàn thành ghép thẻ!'}
              </h1>
              <p className="mt-1.5 text-sm text-muted-foreground">
                Bạn đã ghép xong{' '}
                <strong className="text-foreground">
                  {totalSessionPairs} cặp
                </strong>{' '}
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
                  onClick={() => startNewSession(targetCount)}
                  className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-brand px-6 text-sm font-medium text-brand-foreground transition-colors hover:bg-brand-hover"
                >
                  <RotateCcw className="size-4" />
                  Chơi lại ({targetCount} từ)
                </button>
                {isLargeSet && (
                  <button
                    type="button"
                    onClick={handleOpenSetup}
                    className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-border bg-background px-6 text-sm font-medium text-foreground transition-colors hover:bg-gallery"
                  >
                    <SlidersHorizontal className="size-4" />
                    Đổi số lượng từ
                  </button>
                )}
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
            </motion.section>
          )}

          {phase === 'playing' && currentBatch && (
            <motion.div
              key="playing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
              className="flex w-full max-w-[900px] flex-col gap-5"
            >
              {/* Mobile/Tablet: Thanh đích bay nhỏ gọn trên đầu lưới */}
              <div className="flex items-center justify-between gap-3 lg:hidden">
                <div
                  ref={mobileTrayRef}
                  className={cn(
                    'inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all duration-200 tabular-nums',
                    trayPulse
                      ? 'scale-[1.04] border-ok bg-[#ecfdf5] text-ok shadow-xs'
                      : 'border-border bg-background text-foreground',
                  )}
                >
                  <Check className="size-3.5 text-ok" strokeWidth={2.4} />
                  <span>
                    Đã ghép: {matchedTotal} / {totalSessionPairs}
                  </span>
                </div>

                {totalBatches > 1 && (
                  <span className="rounded-full border border-border bg-background px-3 py-1.5 text-xs font-medium text-muted-foreground tabular-nums">
                    Đợt {batchIndex + 1} / {totalBatches}
                  </span>
                )}
              </div>

              {/* Lưới thẻ ghép 4x3 căn giữa màn hình với hiệu ứng trượt đợt mượt mà */}
              <div className="flex min-w-0 flex-1 flex-col gap-5">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`batch-${batchIndex}`}
                    initial={{ opacity: 0, x: 26, scale: 0.985 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    exit={{ opacity: 0, x: -26, scale: 0.985 }}
                    transition={{ duration: 0.42, ease: APPLE_EASE }}
                    className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 md:gap-4"
                  >
                    {currentBatch.tiles.map((tile) => (
                      <MatchTile
                        key={tile.tileId}
                        tile={tile}
                        status={getTileStatus(tile)}
                        onSelect={handleSelectTile}
                      />
                    ))}
                  </motion.div>
                </AnimatePresence>

                <p className="text-center text-xs text-muted-foreground tabular-nums">
                  Chọn một từ tiếng Anh và nghĩa tiếng Việt tương ứng để ghép
                  cặp · Đã ghép {matchedInBatch} / {currentBatch.cards.length}{' '}
                  cặp
                  {totalBatches > 1 && (
                    <>
                      {' '}
                      · Đợt {batchIndex + 1} / {totalBatches}
                    </>
                  )}
                </p>
              </div>

              {/* Khay "Đã ghép" neo sát mép phải màn hình (Desktop) — đích đáp cho thẻ bay vòng cung */}
              <aside
                aria-label="Danh sách cặp từ đã ghép"
                className={cn(
                  'fixed top-[72px] right-5 bottom-5 z-30 hidden w-[272px] flex-col overflow-hidden rounded-2xl border bg-background transition-all duration-200 lg:flex',
                  trayPulse
                    ? 'border-ok/60 shadow-[0_10px_28px_-8px_rgba(21,128,61,0.24)]'
                    : 'border-border shadow-[0_2px_8px_rgba(0,0,0,0.03)]',
                )}
              >
                {/* Header khay + thanh tiến độ xanh lá mỏng */}
                <div className="border-b border-border px-4 py-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={cn(
                          'flex size-5 items-center justify-center rounded-full bg-ok/15 text-ok transition-transform duration-200',
                          trayPulse && 'scale-115 bg-ok text-white',
                        )}
                      >
                        <Check className="size-3" strokeWidth={2.6} />
                      </span>
                      <span className="text-[13px] font-semibold text-foreground">
                        Đã ghép
                      </span>
                    </div>
                    <span className="rounded-full bg-canvas px-2.5 py-0.5 text-xs font-medium text-foreground-soft tabular-nums">
                      {matchedTotal} / {totalSessionPairs}
                    </span>
                  </div>

                  <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-border">
                    <div
                      className="h-full rounded-full bg-ok transition-all duration-300"
                      style={{ width: `${trayProgressPercent}%` }}
                    />
                  </div>

                  {totalBatches > 1 && (
                    <p className="mt-2 text-[11px] text-muted-foreground tabular-nums">
                      Đợt {batchIndex + 1} / {totalBatches} · Tự chuyển đợt khi
                      xong
                    </p>
                  )}
                </div>

                {/* Vùng danh sách thẻ đã ghép (đích bay nằm ở đỉnh danh sách) */}
                <div
                  ref={desktopTrayRef}
                  className="flex-1 space-y-2 overflow-y-auto p-3"
                >
                  {matchedHistory.length === 0 ? (
                    <div className="flex h-full min-h-[200px] flex-col items-center justify-center rounded-xl border border-dashed border-border bg-canvas/60 px-4 text-center">
                      <p className="text-xs leading-relaxed text-muted-foreground">
                        Ghép đúng một cặp từ, thẻ sẽ bay vào khay này để bạn
                        theo dõi tiến độ.
                      </p>
                    </div>
                  ) : (
                    <AnimatePresence initial={false}>
                      {matchedHistory.map((card) => (
                        <motion.div
                          key={card.id}
                          layout
                          initial={{ opacity: 0, y: -12, scale: 0.94 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          transition={{
                            type: 'spring',
                            stiffness: 440,
                            damping: 30,
                          }}
                          className="flex items-start justify-between gap-2 rounded-xl border border-ok/25 bg-[#ecfdf5]/70 px-3 py-2.5"
                        >
                          <div className="min-w-0">
                            <p className="truncate font-heading text-[13px] font-semibold text-foreground">
                              {card.term}
                            </p>
                            <p className="truncate text-xs text-foreground-soft">
                              {card.definition}
                            </p>
                          </div>
                          <Check
                            className="mt-0.5 size-3.5 shrink-0 text-ok"
                            strokeWidth={2.4}
                          />
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  )}
                </div>
              </aside>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
