import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  BookOpen,
  CheckCircle2,
  Flame,
  RotateCcw,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { buttonVariants } from '@/components/ui/button';
import { useGetSetByIdQuery } from '@/features/library/setsApi';
import { useGetMeQuery } from '@/features/user/meApi';
import { cn } from '@/lib/utils';
import { getApiErrorMessage } from '@/types/api';
import {
  LearnQuestionCard,
  type LearnAnswerState,
} from './components/LearnQuestionCard';
import {
  useCreateStudySessionMutation,
  useToggleCardStarMutation,
  type SessionAnswerItem,
} from './studyApi';
import {
  buildMcqOptions,
  shuffleArray,
  type LearnCard,
  type LearnMasteryLevel,
  type LearnModeFilter,
  type LearnOption,
  type LearnQuestionType,
} from './utils/learnEngine';
import {
  isSpeechSupported,
  speakText,
  stopSpeaking,
  type TtsAccent,
} from './utils/tts';

const LEARN_PREFS_STORAGE_KEY = 'engo:learn-prefs';

interface LearnPrefs {
  modeFilter: LearnModeFilter;
  autoSpeak: boolean;
}

const LEARN_MODE_META: Record<
  LearnModeFilter,
  { label: string; description: string }
> = {
  mixed: {
    label: 'Kết hợp',
    description:
      'Vòng 1 chọn 4 đáp án làm quen mặt chữ → Vòng 2 gõ từ tiếng Anh để thuộc chắc.',
  },
  mcq: {
    label: '4 đáp án',
    description:
      'Chỉ hỏi trắc nghiệm 4 lựa chọn — đúng 1 lần là Đã thuộc, hợp ôn nhanh.',
  },
  typing: {
    label: 'Gõ từ',
    description:
      'Chỉ hỏi gõ từ tiếng Anh — tập trung luyện chính tả và nhớ sâu.',
  },
};

function loadLearnPrefs(): LearnPrefs {
  try {
    const raw = window.localStorage.getItem(LEARN_PREFS_STORAGE_KEY);
    if (!raw) return { modeFilter: 'mixed', autoSpeak: false };
    const parsed = JSON.parse(raw) as Partial<LearnPrefs>;
    const modeFilter: LearnModeFilter =
      parsed.modeFilter === 'mixed' ||
      parsed.modeFilter === 'mcq' ||
      parsed.modeFilter === 'typing'
        ? parsed.modeFilter
        : 'mixed';
    const autoSpeak =
      typeof parsed.autoSpeak === 'boolean' ? parsed.autoSpeak : false;
    return { modeFilter, autoSpeak };
  } catch {
    return { modeFilter: 'mixed', autoSpeak: false };
  }
}

function saveLearnPrefs(prefs: LearnPrefs): void {
  try {
    window.localStorage.setItem(LEARN_PREFS_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Bỏ qua nếu trình duyệt chặn storage
  }
}

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (mins === 0) return `${secs} giây`;
  return `${mins}p ${secs}s`;
}

function createInitialMastery(
  cards: readonly LearnCard[],
): Record<string, LearnMasteryLevel> {
  const map: Record<string, LearnMasteryLevel> = {};
  for (const card of cards) {
    map[card.id] = 0;
  }
  return map;
}

function LearnSkeleton() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <header className="h-14 border-b border-border bg-background px-4 sm:px-8">
        <div className="mx-auto flex h-full max-w-[1280px] items-center justify-between gap-4">
          <div className="h-6 w-48 animate-pulse rounded bg-gallery" />
          <div className="hidden h-2 w-60 animate-pulse rounded-full bg-gallery md:block" />
          <div className="h-8 w-32 animate-pulse rounded-full bg-gallery" />
        </div>
      </header>
      <main className="flex flex-1 flex-col items-center justify-center px-4 py-12">
        <div className="h-[380px] w-full max-w-[672px] animate-pulse rounded-2xl border border-border bg-background" />
        <div className="mt-6 h-4 w-72 animate-pulse rounded bg-gallery" />
      </main>
    </div>
  );
}

export function LearnPage() {
  const { id } = useParams<{ id: string }>();
  const { data: me } = useGetMeQuery();
  const {
    data: studySet,
    isLoading,
    isError,
  } = useGetSetByIdQuery(id ?? '', { skip: !id });

  const [toggleCardStar] = useToggleCardStarMutation();
  const [createStudySession] = useCreateStudySessionMutation();

  const cards = useMemo<LearnCard[]>(
    () => studySet?.cards ?? [],
    [studySet?.cards],
  );

  const cardById = useMemo(() => {
    const map = new Map<string, LearnCard>();
    for (const card of cards) {
      map.set(card.id, card);
    }
    return map;
  }, [cards]);

  const [modeFilter, setModeFilter] = useState<LearnModeFilter>(
    () => loadLearnPrefs().modeFilter,
  );
  const [autoSpeak, setAutoSpeak] = useState<boolean>(
    () => loadLearnPrefs().autoSpeak,
  );
  const [hoveredMode, setHoveredMode] = useState<LearnModeFilter | null>(null);
  const [accentOverride, setAccentOverride] = useState<TtsAccent | null>(null);
  const [optionsOpen, setOptionsOpen] = useState(false);

  const [round, setRound] = useState(1);
  const [masteryMap, setMasteryMap] = useState<
    Record<string, LearnMasteryLevel>
  >(() => createInitialMastery(cards));
  const [queue, setQueue] = useState<string[]>(() => cards.map((c) => c.id));
  const [answerState, setAnswerState] = useState<LearnAnswerState | null>(null);
  const [starredMap, setStarredMap] = useState<Record<string, boolean>>({});
  const [totalAttempts, setTotalAttempts] = useState(0);
  const [correctAttempts, setCorrectAttempts] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);
  const [durationSec, setDurationSec] = useState(0);
  const [sessionStreak, setSessionStreak] = useState<number | null>(null);

  const initializedSetIdRef = useRef<string | null>(null);
  const startedAtRef = useRef<number>(Date.now());
  const sessionAnswersRef = useRef<SessionAnswerItem[]>([]);
  const optionsRef = useRef<HTMLDivElement>(null);
  const ttsSupported = isSpeechSupported();

  const accent: TtsAccent = accentOverride ?? me?.profile?.ttsVoice ?? 'US';

  // Khởi tạo hàng chờ mỗi khi tải xong bộ thẻ mới
  useEffect(() => {
    if (!studySet) return;
    if (initializedSetIdRef.current === studySet.id) return;
    initializedSetIdRef.current = studySet.id;

    setRound(1);
    setMasteryMap(createInitialMastery(studySet.cards));
    setQueue(studySet.cards.map((c) => c.id));
    setAnswerState(null);
    setTotalAttempts(0);
    setCorrectAttempts(0);
    setIsCompleted(false);
    setDurationSec(0);
    setSessionStreak(null);
    sessionAnswersRef.current = [];
    startedAtRef.current = Date.now();
  }, [studySet]);

  const currentCardId = queue[0] ?? null;
  const currentCard = currentCardId
    ? (cardById.get(currentCardId) ?? null)
    : null;
  const currentMastery: LearnMasteryLevel = currentCardId
    ? (masteryMap[currentCardId] ?? 0)
    : 0;

  const questionType: LearnQuestionType = useMemo(() => {
    if (modeFilter === 'mcq') return 'mcq';
    if (modeFilter === 'typing') return 'typing';
    return currentMastery === 0 ? 'mcq' : 'typing';
  }, [modeFilter, currentMastery]);

  // Sinh 4 đáp án trắc nghiệm ổn định cho câu hỏi hiện tại
  const mcqOptions = useMemo<LearnOption[]>(() => {
    if (!currentCard || questionType !== 'mcq') return [];
    return buildMcqOptions(currentCard, cards);
  }, [currentCard, questionType, cards, round, queue.length]);

  // Đóng popover Tùy chọn khi click ra ngoài
  useEffect(() => {
    if (!optionsOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (
        optionsRef.current &&
        !optionsRef.current.contains(event.target as Node)
      ) {
        setOptionsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [optionsOpen]);

  // Lưu tùy chọn chế độ học & tự phát âm vào localStorage
  useEffect(() => {
    saveLearnPrefs({ modeFilter, autoSpeak });
  }, [modeFilter, autoSpeak]);

  // Tự động phát âm khi chuyển câu (nếu người dùng bật)
  useEffect(() => {
    if (!autoSpeak || !currentCard || isCompleted || questionType !== 'mcq') {
      return;
    }
    speakText(currentCard.term, accent);
    return () => stopSpeaking();
  }, [autoSpeak, currentCard, isCompleted, questionType, accent]);

  // Dừng phát âm khi rời trang
  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  const handleRestart = useCallback(
    (nextMode?: LearnModeFilter) => {
      stopSpeaking();
      if (nextMode) {
        setModeFilter(nextMode);
      }
      setRound(1);
      setMasteryMap(createInitialMastery(cards));
      setQueue(cards.map((c) => c.id));
      setAnswerState(null);
      setTotalAttempts(0);
      setCorrectAttempts(0);
      setIsCompleted(false);
      setDurationSec(0);
      setSessionStreak(null);
      sessionAnswersRef.current = [];
      startedAtRef.current = Date.now();
      setOptionsOpen(false);
    },
    [cards],
  );

  const handleSpeak = useCallback(() => {
    if (!currentCard) return;
    if (!ttsSupported) {
      toast.info('Trình duyệt của bạn chưa hỗ trợ đọc phát âm TTS.');
      return;
    }
    speakText(currentCard.term, accent);
  }, [currentCard, accent, ttsSupported]);

  const handleToggleStar = useCallback(async () => {
    if (!currentCard) return;
    const cardId = currentCard.id;
    const prevValue = Boolean(starredMap[cardId]);

    setStarredMap((prev) => ({ ...prev, [cardId]: !prevValue }));

    try {
      const updated = await toggleCardStar(cardId).unwrap();
      setStarredMap((prev) => ({ ...prev, [cardId]: updated.isStarred }));
    } catch (error) {
      setStarredMap((prev) => ({ ...prev, [cardId]: prevValue }));
      toast.error(
        getApiErrorMessage(error, 'Không thể cập nhật đánh dấu sao.'),
      );
    }
  }, [currentCard, starredMap, toggleCardStar]);

  const handleSelectMcq = useCallback(
    (option: LearnOption) => {
      if (answerState !== null || !currentCard) return;
      setTotalAttempts((prev) => prev + 1);
      if (option.isCorrect) {
        setCorrectAttempts((prev) => prev + 1);
      }
      sessionAnswersRef.current.push({
        cardId: currentCard.id,
        prompt: currentCard.term,
        correctAnswer: currentCard.definition,
        userAnswer: option.text,
        isCorrect: option.isCorrect,
      });
      setAnswerState({
        isCorrect: option.isCorrect,
        selectedOptionId: option.id,
      });
    },
    [answerState, currentCard],
  );

  const handleSubmitTyping = useCallback(
    (typedValue: string, isCorrect: boolean) => {
      if (answerState !== null || !currentCard) return;
      setTotalAttempts((prev) => prev + 1);
      if (isCorrect) {
        setCorrectAttempts((prev) => prev + 1);
      }
      sessionAnswersRef.current.push({
        cardId: currentCard.id,
        prompt: currentCard.definition,
        correctAnswer: currentCard.term,
        userAnswer: typedValue || '(Không nhớ)',
        isCorrect,
      });
      setAnswerState({
        isCorrect,
        typedAnswer: typedValue,
      });
    },
    [answerState, currentCard],
  );

  const handleNext = useCallback(() => {
    if (!currentCardId || answerState === null) return;
    stopSpeaking();

    const nextMasteryMap: Record<string, LearnMasteryLevel> = {
      ...masteryMap,
    };

    if (answerState.isCorrect) {
      if (modeFilter === 'mixed') {
        const currentLevel = nextMasteryMap[currentCardId] ?? 0;
        nextMasteryMap[currentCardId] = currentLevel === 0 ? 1 : 2;
      } else {
        nextMasteryMap[currentCardId] = 2;
      }
    }

    const remainingInRound = queue.slice(1);
    const nextQueue = answerState.isCorrect
      ? remainingInRound
      : [...remainingInRound, currentCardId];

    setMasteryMap(nextMasteryMap);
    setAnswerState(null);

    if (nextQueue.length > 0) {
      setQueue(nextQueue);
      return;
    }

    // Hết vòng hiện tại → kiểm tra còn thẻ nào chưa đạt mức Đã thuộc (2) không
    const unmasteredIds = cards
      .map((card) => card.id)
      .filter((cardId) => (nextMasteryMap[cardId] ?? 0) < 2);

    if (unmasteredIds.length > 0) {
      setRound((prev) => prev + 1);
      setQueue(shuffleArray(unmasteredIds));
      return;
    }

    // Hoàn thành toàn bộ bộ thẻ → lưu StudySession lên Backend
    const elapsedSec = Math.max(
      1,
      Math.round((Date.now() - startedAtRef.current) / 1000),
    );
    setDurationSec(elapsedSec);
    setQueue([]);
    setIsCompleted(true);

    const answers = sessionAnswersRef.current;
    const totalItems = answers.length || cards.length;
    const correctItems = answers.filter((item) => item.isCorrect).length;

    void createStudySession({
      setId: studySet?.id,
      mode: 'LEARN',
      totalItems,
      correctItems,
      durationSec: elapsedSec,
      answers,
    })
      .unwrap()
      .then((session) => {
        if (typeof session.currentStreak === 'number') {
          setSessionStreak(session.currentStreak);
        }
      })
      .catch((error) => {
        toast.error(
          getApiErrorMessage(error, 'Không thể lưu lịch sử phiên học.'),
        );
      });
  }, [
    currentCardId,
    answerState,
    masteryMap,
    modeFilter,
    queue,
    cards,
    studySet?.id,
    createStudySession,
  ]);

  // Phím tắt 1–4 chọn đáp án MCQ & Enter để chuyển câu tiếp
  useEffect(() => {
    if (isCompleted) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isTypingField =
        target?.tagName === 'INPUT' || target?.tagName === 'TEXTAREA';

      if (questionType === 'mcq' && answerState === null && !isTypingField) {
        const index = Number(event.key) - 1;
        if (index >= 0 && index < mcqOptions.length) {
          event.preventDefault();
          handleSelectMcq(mcqOptions[index]);
        }
        return;
      }

      if (event.key === 'Enter' && answerState !== null && !isTypingField) {
        event.preventDefault();
        handleNext();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    isCompleted,
    questionType,
    answerState,
    mcqOptions,
    handleSelectMcq,
    handleNext,
  ]);

  const notLearnedCount = useMemo(
    () => cards.filter((c) => (masteryMap[c.id] ?? 0) === 0).length,
    [cards, masteryMap],
  );
  const familiarCount = useMemo(
    () => cards.filter((c) => (masteryMap[c.id] ?? 0) === 1).length,
    [cards, masteryMap],
  );
  const masteredCount = useMemo(
    () => cards.filter((c) => (masteryMap[c.id] ?? 0) === 2).length,
    [cards, masteryMap],
  );

  const progressPercent = useMemo(() => {
    if (cards.length === 0) return 0;
    if (modeFilter === 'mixed') {
      const completedSteps = familiarCount + masteredCount * 2;
      return Math.round((completedSteps / (cards.length * 2)) * 100);
    }
    return Math.round((masteredCount / cards.length) * 100);
  }, [cards.length, modeFilter, familiarCount, masteredCount]);

  const roundCompletedCount =
    modeFilter === 'mixed' && round === 1
      ? familiarCount + masteredCount
      : masteredCount;

  const progressLabel =
    modeFilter === 'mixed'
      ? `Vòng ${round} · ${roundCompletedCount} / ${cards.length}`
      : `${masteredCount} / ${cards.length} thẻ`;

  const accuracyPercent =
    totalAttempts > 0
      ? Math.round((correctAttempts / totalAttempts) * 100)
      : 100;

  const backHref = id ? `/sets/${id}` : '/library';
  const flashcardsHref = id ? `/sets/${id}/flashcards` : '/library';

  if (isLoading) {
    return <LearnSkeleton />;
  }

  if (isError || !studySet) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-4 text-center">
        <div className="w-full max-w-md rounded-2xl border border-border bg-background p-8">
          <div className="mx-auto flex size-11 items-center justify-center rounded-full bg-gallery text-muted-foreground">
            <BookOpen className="size-5" strokeWidth={1.75} />
          </div>
          <h1 className="mt-4 font-heading text-xl font-semibold text-foreground">
            Không tìm thấy bộ thẻ
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Bộ thẻ này có thể đã bị xóa hoặc bạn không có quyền truy cập.
          </p>
          <Link
            to="/library"
            className={cn(
              buttonVariants({ variant: 'default' }),
              'mt-6 h-10 rounded-full px-6',
            )}
          >
            Quay lại Thư viện
          </Link>
        </div>
      </div>
    );
  }

  if (cards.length < 2) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-4 text-center">
        <div className="w-full max-w-md rounded-2xl border border-border bg-background p-8">
          <div className="mx-auto flex size-11 items-center justify-center rounded-full bg-gallery text-muted-foreground">
            <BookOpen className="size-5" strokeWidth={1.75} />
          </div>
          <h1 className="mt-4 font-heading text-xl font-semibold text-foreground">
            Cần tối thiểu 2 thẻ để học thích ứng
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Bộ thẻ{' '}
            <span className="font-medium text-foreground">
              {studySet.title}
            </span>{' '}
            hiện có {cards.length} thẻ. Hãy bổ sung thêm thẻ từ vựng để bắt đầu
            chế độ Learn.
          </p>
          <div className="mt-6 flex flex-col gap-2.5">
            {studySet.isOwner && (
              <Link
                to={`/sets/${studySet.id}/edit`}
                className={cn(
                  buttonVariants({ variant: 'default' }),
                  'h-10 w-full rounded-full px-5',
                )}
              >
                Thêm thẻ vào bộ
              </Link>
            )}
            <Link
              to={backHref}
              className={cn(
                buttonVariants({ variant: 'outline' }),
                'h-10 w-full rounded-full px-5',
              )}
            >
              Quay lại
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      {/* Topbar 56px giống Figma Frame 09 */}
      <header className="sticky top-0 z-30 h-14 border-b border-border bg-background px-4 sm:px-8">
        <div className="mx-auto flex h-full max-w-[1280px] items-center justify-between gap-4">
          {/* Trái: Nút đóng + tên bộ thẻ */}
          <div className="flex min-w-0 items-center gap-3">
            <Link
              to={backHref}
              aria-label="Đóng chế độ học"
              className="flex size-8 shrink-0 items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors hover:border-border-strong hover:bg-canvas"
            >
              <X className="size-4" strokeWidth={1.8} />
            </Link>
            <p className="truncate text-[13px] font-medium tracking-[-0.01em] text-muted-foreground">
              Học thích ứng · {studySet.title}
            </p>
          </div>

          {/* Giữa: Thanh tiến độ cam + Vòng / Số thẻ */}
          <div className="hidden items-center justify-center gap-3 md:flex">
            <div className="h-1 w-60 overflow-hidden rounded-full bg-gallery">
              <div
                className="h-full rounded-full bg-brand transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <span className="text-[13px] font-medium tracking-[-0.01em] text-muted-foreground tabular-nums">
              {progressLabel}
            </span>
          </div>

          {/* Phải: Nút Chế độ + popover */}
          <div className="relative shrink-0" ref={optionsRef}>
            <button
              type="button"
              onClick={() => {
                setHoveredMode(null);
                setOptionsOpen((prev) => !prev);
              }}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border border-border bg-background px-3 text-[13px] font-medium tracking-[-0.01em] text-foreground transition-colors hover:border-border-strong hover:bg-canvas"
            >
              <SlidersHorizontal className="size-3.5" strokeWidth={1.8} />
              <span>Chế độ: {LEARN_MODE_META[modeFilter].label}</span>
            </button>

            {optionsOpen && (
              <div className="absolute right-0 mt-2 w-80 rounded-xl border border-border bg-background p-4 shadow-sm">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <p className="text-xs font-medium text-muted-foreground">
                      Dạng câu hỏi
                    </p>
                    <div
                      className="grid grid-cols-3 gap-1.5 rounded-full bg-track-pill p-1"
                      onMouseLeave={() => setHoveredMode(null)}
                    >
                      {(['mixed', 'mcq', 'typing'] as const).map((modeId) => (
                        <button
                          key={modeId}
                          type="button"
                          onMouseEnter={() => setHoveredMode(modeId)}
                          onFocus={() => setHoveredMode(modeId)}
                          onClick={() => handleRestart(modeId)}
                          className={cn(
                            'cursor-pointer rounded-full py-1.5 text-xs font-medium transition-colors',
                            modeFilter === modeId
                              ? 'bg-primary text-primary-foreground'
                              : 'text-muted-foreground hover:text-foreground',
                          )}
                        >
                          {LEARN_MODE_META[modeId].label}
                        </button>
                      ))}
                    </div>

                    <div className="rounded-lg border border-border bg-canvas px-3 py-2.5 text-xs leading-relaxed text-foreground-soft">
                      <p>
                        {LEARN_MODE_META[hoveredMode ?? modeFilter].description}
                      </p>
                      <p className="mt-1 text-[11px] text-muted-foreground">
                        Đổi dạng câu hỏi sẽ bắt đầu lại vòng học.
                      </p>
                    </div>
                  </div>

                  {ttsSupported && (
                    <>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium text-foreground">
                          Tự động phát âm
                        </span>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={autoSpeak}
                          onClick={() => setAutoSpeak((prev) => !prev)}
                          className={cn(
                            'relative h-5 w-9 cursor-pointer rounded-full transition-colors',
                            autoSpeak ? 'bg-primary' : 'bg-border-strong',
                          )}
                        >
                          <span
                            className={cn(
                              'block size-4 translate-x-0.5 rounded-full bg-background transition-transform',
                              autoSpeak && 'translate-x-[18px]',
                            )}
                          />
                        </button>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium text-foreground">
                          Giọng đọc
                        </span>
                        <div className="flex gap-1 rounded-full bg-track-pill p-0.5">
                          {(
                            [
                              { id: 'US', label: 'US' },
                              { id: 'UK', label: 'UK' },
                            ] as const
                          ).map((item) => (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => setAccentOverride(item.id)}
                              className={cn(
                                'cursor-pointer rounded-full px-2.5 py-1 text-xs font-medium transition-colors',
                                accent === item.id
                                  ? 'bg-primary text-primary-foreground'
                                  : 'text-muted-foreground hover:text-foreground',
                              )}
                            >
                              {item.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </>
                  )}

                  <div className="border-t border-border pt-3">
                    <button
                      type="button"
                      onClick={() => handleRestart()}
                      className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-full border border-border py-2 text-xs font-medium text-foreground transition-colors hover:bg-canvas"
                    >
                      <RotateCcw className="size-3.5" strokeWidth={1.8} />
                      <span>Học lại từ đầu</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Thanh tiến độ cho Mobile */}
      <div className="flex items-center gap-3 border-b border-border bg-background px-4 py-2.5 md:hidden">
        <div className="h-1 flex-1 overflow-hidden rounded-full bg-gallery">
          <div
            className="h-full rounded-full bg-brand transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
        <span className="text-xs font-medium text-muted-foreground tabular-nums">
          {progressLabel}
        </span>
      </div>

      {/* Nội dung chính */}
      <main className="flex flex-1 flex-col items-center justify-center px-4 py-8 sm:px-6 sm:py-12">
        {isCompleted ? (
          <section className="w-full max-w-[540px] rounded-2xl border border-border bg-background p-7 text-center sm:p-10">
            <div className="mx-auto flex size-12 items-center justify-center rounded-full border border-ok/30 bg-ok/10 text-ok">
              <CheckCircle2 className="size-6" strokeWidth={1.8} />
            </div>

            <h1 className="mt-5 font-heading text-2xl font-semibold tracking-[-0.02em] text-foreground">
              Hoàn thành phiên học!
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Bạn đã thuộc toàn bộ {cards.length} thuật ngữ trong bộ thẻ{' '}
              <span className="font-medium text-foreground">
                {studySet.title}
              </span>
              .
            </p>

            {sessionStreak !== null && sessionStreak > 0 && (
              <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-brand/30 bg-brand-soft px-3.5 py-1.5 text-xs font-medium text-brand tabular-nums">
                <Flame className="size-3.5" strokeWidth={2} />
                <span>Chuỗi học tập: {sessionStreak} ngày liên tiếp</span>
              </div>
            )}

            <div className="mt-6 grid grid-cols-3 gap-3">
              <div className="rounded-xl border border-border bg-canvas p-3.5">
                <p className="font-heading text-xl font-semibold text-foreground tabular-nums">
                  {accuracyPercent}%
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Độ chính xác
                </p>
              </div>
              <div className="rounded-xl border border-border bg-canvas p-3.5">
                <p className="font-heading text-xl font-semibold text-foreground tabular-nums">
                  {cards.length}/{cards.length}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">Đã thuộc</p>
              </div>
              <div className="rounded-xl border border-border bg-canvas p-3.5">
                <p className="font-heading text-xl font-semibold text-foreground tabular-nums">
                  {formatDuration(durationSec)}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Thời gian
                </p>
              </div>
            </div>

            <div className="mt-7 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => handleRestart()}
                className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-brand px-5 text-sm font-medium text-white transition-colors hover:bg-brand-hover"
              >
                <RotateCcw className="size-4 shrink-0" strokeWidth={1.8} />
                <span>Học lại từ đầu</span>
              </button>
              <Link
                to={flashcardsHref}
                className={cn(
                  buttonVariants({ variant: 'outline' }),
                  'h-10 w-full whitespace-nowrap rounded-full px-5',
                )}
              >
                Chuyển sang Flashcards
              </Link>
              <Link
                to="/library"
                className={cn(
                  buttonVariants({ variant: 'outline' }),
                  'h-10 w-full whitespace-nowrap rounded-full px-5',
                )}
              >
                Về Thư viện
              </Link>
            </div>
          </section>
        ) : (
          currentCard && (
            <div className="flex w-full max-w-[672px] flex-col items-center">
              <LearnQuestionCard
                card={currentCard}
                questionType={questionType}
                mcqOptions={mcqOptions}
                answerState={answerState}
                isStarred={Boolean(starredMap[currentCard.id])}
                ttsSupported={ttsSupported}
                onSpeak={handleSpeak}
                onToggleStar={() => {
                  void handleToggleStar();
                }}
                onSelectMcq={handleSelectMcq}
                onSubmitTyping={handleSubmitTyping}
                onNext={handleNext}
              />

              {/* 3 chấm trạng thái phía dưới thẻ giống Figma Frame 09 */}
              <div className="mt-6 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs text-muted-foreground tabular-nums">
                <span className="inline-flex items-center gap-2">
                  <span className="size-1.5 rounded-full bg-faint" />
                  <span>Chưa thuộc ({notLearnedCount})</span>
                </span>
                <span className="text-border-strong" aria-hidden="true">
                  ·
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="size-1.5 rounded-full bg-foreground-soft" />
                  <span>Đang nhận biết ({familiarCount})</span>
                </span>
                <span className="text-border-strong" aria-hidden="true">
                  ·
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="size-1.5 rounded-full bg-foreground" />
                  <span>Đã thuộc ({masteredCount})</span>
                </span>
              </div>
            </div>
          )
        )}
      </main>
    </div>
  );
}
