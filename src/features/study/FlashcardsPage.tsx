import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowLeftRight,
  ArrowRight,
  CheckCircle2,
  Flame,
  RotateCcw,
  Settings,
  Shuffle,
  Volume2,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { buttonVariants } from '@/components/ui/button';
import { useGetSetByIdQuery } from '@/features/library/setsApi';
import type { CardItem } from '@/features/library/types';
import { useGetMeQuery } from '@/features/user/meApi';
import { cn } from '@/lib/utils';
import { getApiErrorMessage } from '@/types/api';
import { Flashcard3D } from './components/Flashcard3D';
import {
  useCreateStudySessionMutation,
  useReviewCardMutation,
  useToggleCardStarMutation,
  type SessionAnswerItem,
} from './studyApi';
import {
  isSpeechSupported,
  speakText,
  stopSpeaking,
  type TtsAccent,
} from './utils/tts';

function shuffleCards(cards: CardItem[]): CardItem[] {
  const copy = [...cards];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (mins === 0) return `${secs} giây`;
  return `${mins}p ${secs}s`;
}

function FlashcardsSkeleton() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <header className="h-14 border-b border-border bg-background px-6">
        <div className="mx-auto flex h-full max-w-[1280px] items-center justify-between">
          <div className="h-6 w-44 animate-pulse rounded bg-gallery" />
          <div className="h-2 w-64 animate-pulse rounded-full bg-gallery" />
          <div className="h-8 w-36 animate-pulse rounded-full bg-gallery" />
        </div>
      </header>
      <main className="flex flex-1 flex-col items-center justify-center px-6">
        <div className="h-[360px] w-full max-w-[672px] animate-pulse rounded-2xl border border-border bg-background" />
        <div className="mt-6 grid w-full max-w-[448px] grid-cols-2 gap-3">
          <div className="h-11 animate-pulse rounded-full bg-gallery" />
          <div className="h-11 animate-pulse rounded-full bg-gallery" />
        </div>
      </main>
    </div>
  );
}

export function FlashcardsPage() {
  const { id } = useParams<{ id: string }>();
  const { data: me } = useGetMeQuery();
  const {
    data: studySet,
    isLoading,
    isError,
  } = useGetSetByIdQuery(id ?? '', { skip: !id });

  const [reviewCard] = useReviewCardMutation();
  const [toggleCardStar] = useToggleCardStarMutation();
  const [createStudySession] = useCreateStudySessionMutation();

  const [customDeck, setCustomDeck] = useState<CardItem[] | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isShuffled, setIsShuffled] = useState(false);
  const [isReversed, setIsReversed] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(false);
  const [accentOverride, setAccentOverride] = useState<TtsAccent | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [starredMap, setStarredMap] = useState<Record<string, boolean>>({});
  const [results, setResults] = useState<Record<string, boolean>>({});
  const [isCompleted, setIsCompleted] = useState(false);
  const [sessionDurationSec, setSessionDurationSec] = useState(0);
  const [sessionStreak, setSessionStreak] = useState<number | null>(null);

  const settingsRef = useRef<HTMLDivElement>(null);
  const sessionStartRef = useRef<number>(0);

  const accent: TtsAccent = accentOverride ?? me?.profile?.ttsVoice ?? 'US';
  const deck = customDeck ?? studySet?.cards ?? [];
  const totalCards = deck.length;
  const currentCard = deck[currentIndex] ?? null;

  const knownCount = deck.filter((card) => results[card.id] === true).length;
  const forgotCards = deck.filter((card) => results[card.id] === false);
  const forgotCount = forgotCards.length;
  const remainingCount = Math.max(0, totalCards - knownCount - forgotCount);

  const progressPercent =
    totalCards > 0
      ? Math.round(
          ((isCompleted ? totalCards : currentIndex + 1) / totalCards) * 100,
        )
      : 0;

  // Khởi tạo mốc thời gian bắt đầu phiên học
  useEffect(() => {
    sessionStartRef.current = Date.now();
    return () => stopSpeaking();
  }, []);

  // Đóng popover cài đặt khi bấm ra ngoài
  useEffect(() => {
    if (!settingsOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (
        settingsRef.current &&
        !settingsRef.current.contains(event.target as Node)
      ) {
        setSettingsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [settingsOpen]);

  const handleSpeakCurrent = useCallback(() => {
    if (!currentCard) return;
    if (!isSpeechSupported()) {
      toast.info('Trình duyệt của bạn chưa hỗ trợ đọc phát âm TTS.');
      return;
    }
    speakText(currentCard.term, accent);
  }, [currentCard, accent]);

  // Tự động đọc khi chuyển sang thẻ mới (nếu bật Tự động đọc)
  useEffect(() => {
    if (!autoSpeak || isCompleted || !currentCard) return;
    speakText(currentCard.term, accent);
  }, [autoSpeak, isCompleted, currentCard, accent]);

  const handleToggleStar = async () => {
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
  };

  const handleShuffle = useCallback(() => {
    if (deck.length < 2) return;
    stopSpeaking();
    setCustomDeck(shuffleCards(deck));
    setCurrentIndex(0);
    setIsFlipped(false);
    setIsShuffled(true);
    toast.success('Đã trộn ngẫu nhiên thứ tự thẻ');
  }, [deck]);

  const handlePrev = useCallback(() => {
    if (currentIndex <= 0) return;
    stopSpeaking();
    setCurrentIndex((prev) => prev - 1);
    setIsFlipped(false);
  }, [currentIndex]);

  const handleNext = useCallback(() => {
    if (currentIndex >= totalCards - 1) return;
    stopSpeaking();
    setCurrentIndex((prev) => prev + 1);
    setIsFlipped(false);
  }, [currentIndex, totalCards]);

  const handleGrade = useCallback(
    (known: boolean) => {
      if (!currentCard || isCompleted) return;
      stopSpeaking();

      const nextResults = { ...results, [currentCard.id]: known };
      setResults(nextResults);

      // Gửi đánh giá SM-2 về backend (chạy nền, không chặn trải nghiệm lật thẻ)
      void reviewCard({
        cardId: currentCard.id,
        rating: known ? 'GOOD' : 'AGAIN',
      })
        .unwrap()
        .catch((error) => {
          toast.error(
            getApiErrorMessage(error, 'Không thể lưu tiến độ ôn tập thẻ này.'),
          );
        });

      const isLastCard = currentIndex >= totalCards - 1;
      if (!isLastCard) {
        setIsFlipped(false);
        setCurrentIndex((prev) => prev + 1);
        return;
      }

      // Hoàn thành vòng học -> lưu StudySession lên backend
      const durationSec = Math.max(
        1,
        Math.round((Date.now() - sessionStartRef.current) / 1000),
      );
      setSessionDurationSec(durationSec);
      setIsCompleted(true);

      const answers: SessionAnswerItem[] = deck.map((card) => {
        const isCorrect = nextResults[card.id] === true;
        return {
          cardId: card.id,
          prompt: card.term,
          correctAnswer: card.definition,
          userAnswer: isCorrect ? 'Đã thuộc' : 'Chưa thuộc',
          isCorrect,
        };
      });

      const correctItems = answers.filter((item) => item.isCorrect).length;

      void createStudySession({
        setId: studySet?.id,
        mode: 'FLASHCARDS',
        totalItems: deck.length,
        correctItems,
        durationSec,
        answers,
      })
        .unwrap()
        .then((session) => {
          if (typeof session.currentStreak === 'number') {
            setSessionStreak(session.currentStreak);
          }
        })
        .catch(() => {
          // Không chặn màn tổng kết nếu lưu session phụ thất bại
        });
    },
    [
      currentCard,
      isCompleted,
      results,
      reviewCard,
      currentIndex,
      totalCards,
      deck,
      createStudySession,
      studySet?.id,
    ],
  );

  // Phím tắt: Space (lật), ← (Chưa thuộc), → (Đã thuộc), S (Trộn thẻ)
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (isCompleted || !currentCard) return;

      if (event.code === 'Space') {
        event.preventDefault();
        setIsFlipped((prev) => !prev);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        handleGrade(false);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        handleGrade(true);
      } else if (event.key.toLowerCase() === 's') {
        event.preventDefault();
        handleShuffle();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isCompleted, currentCard, handleGrade, handleShuffle]);

  const handleRestartAll = () => {
    stopSpeaking();
    setCustomDeck(null);
    setCurrentIndex(0);
    setIsFlipped(false);
    setIsShuffled(false);
    setResults({});
    setIsCompleted(false);
    setSessionStreak(null);
    sessionStartRef.current = Date.now();
  };

  const handleStudyMissedOnly = () => {
    if (forgotCards.length === 0) return;
    stopSpeaking();
    setCustomDeck(forgotCards);
    setCurrentIndex(0);
    setIsFlipped(false);
    setResults({});
    setIsCompleted(false);
    setSessionStreak(null);
    sessionStartRef.current = Date.now();
  };

  if (isLoading) {
    return <FlashcardsSkeleton />;
  }

  if (isError || !studySet || studySet.cards.length === 0) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-4 text-center">
        <h1 className="font-heading text-xl font-semibold tracking-[-0.02em] text-foreground">
          {studySet && studySet.cards.length === 0
            ? 'Bộ thẻ này chưa có thẻ nào để học'
            : 'Không tìm thấy bộ thẻ'}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Bộ thẻ có thể đã bị xóa hoặc bạn chưa có quyền truy cập.
        </p>
        <Link
          to="/library"
          className={`${buttonVariants({ variant: 'outline' })} mt-6`}
        >
          Quay lại thư viện
        </Link>
      </div>
    );
  }

  const accuracyPercent =
    totalCards > 0 ? Math.round((knownCount / totalCards) * 100) : 0;

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-foreground">
      {/* Focus Mode Header (Figma Frame 07) */}
      <header className="sticky top-0 z-40 h-14 border-b border-border bg-background">
        <div className="mx-auto flex h-full max-w-[1280px] items-center justify-between gap-4 px-4 sm:px-6">
          {/* Trái: Nút đóng + Tên bộ thẻ */}
          <div className="flex min-w-0 items-center gap-3">
            <Link
              to={`/sets/${studySet.id}`}
              aria-label="Đóng chế độ học"
              title="Quay lại chi tiết bộ thẻ"
              className="flex size-8 shrink-0 items-center justify-center rounded-full border border-border text-foreground-soft transition-colors hover:border-border-strong hover:bg-gallery hover:text-foreground"
            >
              <X className="size-4" strokeWidth={1.7} />
            </Link>
            <p className="truncate text-[13px] font-medium tracking-[-0.01em] text-muted-foreground">
              {studySet.title}
            </p>
          </div>

          {/* Giữa: Thanh tiến độ + Số thẻ */}
          <div className="hidden max-w-[384px] flex-1 items-center justify-center gap-3 md:flex">
            <div className="h-1 flex-1 overflow-hidden rounded-full bg-gallery">
              <div
                className="h-full rounded-full bg-brand transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
              {isCompleted ? totalCards : currentIndex + 1} / {totalCards}
            </span>
          </div>

          {/* Phải: Mode switcher + Cài đặt phiên học */}
          <div className="flex shrink-0 items-center gap-2">
            <div className="hidden items-center rounded-full bg-track-pill p-0.5 sm:flex">
              <span className="rounded-full bg-primary px-3 py-1 text-[13px] font-medium text-primary-foreground">
                Thẻ
              </span>
              <button
                type="button"
                onClick={() =>
                  toast.info(
                    'Chế độ Trắc nghiệm sẽ được mở khóa ở ticket ENGO-40.',
                  )
                }
                className="cursor-pointer rounded-full px-3 py-1 text-[13px] font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                Trắc nghiệm
              </button>
            </div>

            <div className="relative" ref={settingsRef}>
              <button
                type="button"
                aria-label="Cài đặt phiên học"
                aria-expanded={settingsOpen}
                onClick={() => setSettingsOpen((prev) => !prev)}
                className="flex size-8 cursor-pointer items-center justify-center rounded-full text-foreground-soft transition-colors hover:bg-gallery hover:text-foreground"
              >
                <Settings className="size-4" strokeWidth={1.7} />
              </button>

              {settingsOpen && (
                <div className="absolute right-0 mt-2 w-64 rounded-xl border border-border bg-background p-4 shadow-lg">
                  <p className="text-xs font-semibold text-foreground">
                    Giọng phát âm (TTS)
                  </p>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    {(['US', 'UK'] as const).map((voice) => (
                      <button
                        key={voice}
                        type="button"
                        onClick={() => setAccentOverride(voice)}
                        className={cn(
                          'cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors',
                          accent === voice
                            ? 'border-foreground bg-primary text-primary-foreground'
                            : 'border-border bg-background text-foreground-soft hover:bg-gallery',
                        )}
                      >
                        {voice === 'US' ? 'Anh - Mỹ (US)' : 'Anh - Anh (UK)'}
                      </button>
                    ))}
                  </div>

                  <div className="mt-4 border-t border-border pt-3">
                    <p className="text-xs font-semibold text-foreground">
                      Phím tắt nhanh
                    </p>
                    <ul className="mt-2 space-y-1.5 text-xs text-muted-foreground">
                      <li className="flex justify-between">
                        <span>Lật thẻ</span>
                        <kbd className="rounded border border-border bg-canvas px-1.5 py-0.5 font-mono text-[11px] text-foreground">
                          Space
                        </kbd>
                      </li>
                      <li className="flex justify-between">
                        <span>Chưa thuộc</span>
                        <kbd className="rounded border border-border bg-canvas px-1.5 py-0.5 font-mono text-[11px] text-foreground">
                          ←
                        </kbd>
                      </li>
                      <li className="flex justify-between">
                        <span>Đã thuộc</span>
                        <kbd className="rounded border border-border bg-canvas px-1.5 py-0.5 font-mono text-[11px] text-foreground">
                          →
                        </kbd>
                      </li>
                      <li className="flex justify-between">
                        <span>Trộn thẻ</span>
                        <kbd className="rounded border border-border bg-canvas px-1.5 py-0.5 font-mono text-[11px] text-foreground">
                          S
                        </kbd>
                      </li>
                    </ul>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Progress Bar */}
      <div className="flex items-center gap-3 border-b border-border bg-background px-4 py-2 md:hidden">
        <div className="h-1 flex-1 overflow-hidden rounded-full bg-gallery">
          <div
            className="h-full rounded-full bg-brand transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
        <span className="text-xs text-muted-foreground tabular-nums">
          {isCompleted ? totalCards : currentIndex + 1} / {totalCards}
        </span>
      </div>

      {/* Main Content */}
      <main className="flex flex-1 flex-col items-center justify-center px-4 py-10 sm:px-6">
        {isCompleted ? (
          /* Màn hình tổng kết chúc mừng */
          <section className="w-full max-w-[520px] rounded-2xl border border-border bg-background p-8 text-center shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
            <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-brand-soft text-brand">
              <CheckCircle2 className="size-7" strokeWidth={1.8} />
            </div>

            <h2 className="mt-4 font-heading text-2xl font-semibold tracking-[-0.025em] text-foreground">
              Hoàn thành vòng học!
            </h2>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Bạn đã hoàn thành{' '}
              <strong className="text-foreground">{totalCards}</strong> thẻ
              trong bộ{' '}
              <strong className="text-foreground">{studySet.title}</strong>.
            </p>

            {sessionStreak !== null && sessionStreak > 0 && (
              <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-brand/30 bg-brand-soft px-3.5 py-1 text-xs font-medium text-brand">
                <Flame className="size-3.5 fill-brand" />
                Chuỗi học liên tiếp: {sessionStreak} ngày
              </div>
            )}

            <div className="mt-6 grid grid-cols-3 gap-3 rounded-xl border border-border bg-canvas p-4 tabular-nums">
              <div>
                <p className="font-heading text-2xl font-semibold text-ok">
                  {knownCount}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">Đã thuộc</p>
              </div>
              <div>
                <p className="font-heading text-2xl font-semibold text-brand">
                  {forgotCount}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Cần ôn lại
                </p>
              </div>
              <div>
                <p className="font-heading text-2xl font-semibold text-foreground">
                  {accuracyPercent}%
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {formatDuration(sessionDurationSec)}
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-2.5">
              {forgotCount > 0 && (
                <button
                  type="button"
                  onClick={handleStudyMissedOnly}
                  className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-brand px-6 text-sm font-medium text-brand-foreground transition-colors hover:bg-brand-hover"
                >
                  <RotateCcw className="size-4" />
                  Học lại {forgotCount} thẻ chưa nhớ
                </button>
              )}

              <button
                type="button"
                onClick={handleRestartAll}
                className={cn(
                  'inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full px-6 text-sm font-medium transition-colors',
                  forgotCount === 0
                    ? 'bg-primary text-primary-foreground hover:opacity-90'
                    : 'border border-border bg-background text-foreground hover:bg-gallery',
                )}
              >
                <RotateCcw className="size-4" />
                Học lại toàn bộ ({studySet.cards.length} thẻ)
              </button>

              <Link
                to="/library"
                className="inline-flex h-11 w-full items-center justify-center rounded-full border border-border bg-background px-6 text-sm font-medium text-foreground-soft transition-colors hover:bg-gallery hover:text-foreground"
              >
                Quay lại thư viện
              </Link>
            </div>
          </section>
        ) : (
          currentCard && (
            <div className="flex w-full max-w-[672px] flex-col items-center">
              {/* Thẻ Flashcard 3D */}
              <Flashcard3D
                card={currentCard}
                cefrLevel={studySet.cefrLevel}
                isFlipped={isFlipped}
                isReversed={isReversed}
                isStarred={Boolean(starredMap[currentCard.id])}
                onFlip={() => setIsFlipped((prev) => !prev)}
                onSpeak={handleSpeakCurrent}
                onToggleStar={() => void handleToggleStar()}
              />

              {/* 2 nút chấm điểm chính: Chưa thuộc / Đã thuộc */}
              <div className="mt-6 grid w-full max-w-[448px] grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => handleGrade(false)}
                  className="flex h-11 cursor-pointer items-center justify-center rounded-full border border-border bg-background px-6 text-sm font-medium text-foreground transition-colors hover:border-border-strong hover:bg-gallery"
                >
                  Chưa thuộc
                </button>
                <button
                  type="button"
                  onClick={() => handleGrade(true)}
                  className="flex h-11 cursor-pointer items-center justify-center rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
                >
                  Đã thuộc
                </button>
              </div>

              {/* Thanh điều khiển phụ: Prev · Trộn thẻ · Đảo mặt · Tự động đọc · Next */}
              <div className="mt-6 flex w-full flex-wrap items-center justify-center gap-4 sm:gap-6">
                <button
                  type="button"
                  disabled={currentIndex === 0}
                  onClick={handlePrev}
                  aria-label="Thẻ trước"
                  title="Thẻ trước"
                  className="flex size-8 cursor-pointer items-center justify-center rounded-full border border-border bg-background text-foreground-soft transition-colors hover:border-border-strong hover:bg-gallery hover:text-foreground disabled:cursor-not-allowed disabled:opacity-35"
                >
                  <ArrowLeft className="size-4" strokeWidth={1.7} />
                </button>

                <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-5">
                  <button
                    type="button"
                    onClick={handleShuffle}
                    className={cn(
                      'inline-flex cursor-pointer items-center gap-1.5 text-xs transition-colors',
                      isShuffled
                        ? 'font-medium text-brand'
                        : 'text-muted-foreground hover:text-foreground',
                    )}
                  >
                    <Shuffle className="size-3.5" strokeWidth={1.7} />
                    Trộn thẻ
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setIsReversed((prev) => !prev);
                      setIsFlipped(false);
                    }}
                    className={cn(
                      'inline-flex cursor-pointer items-center gap-1.5 text-xs transition-colors',
                      isReversed
                        ? 'font-medium text-brand'
                        : 'text-muted-foreground hover:text-foreground',
                    )}
                  >
                    <ArrowLeftRight className="size-3.5" strokeWidth={1.7} />
                    Đảo mặt ({isReversed ? 'Việt → Anh' : 'Anh → Việt'})
                  </button>

                  <button
                    type="button"
                    onClick={() => setAutoSpeak((prev) => !prev)}
                    className={cn(
                      'inline-flex cursor-pointer items-center gap-1.5 text-xs transition-colors',
                      autoSpeak
                        ? 'font-medium text-brand'
                        : 'text-muted-foreground hover:text-foreground',
                    )}
                  >
                    <Volume2 className="size-3.5" strokeWidth={1.7} />
                    Tự động đọc
                  </button>
                </div>

                <button
                  type="button"
                  disabled={currentIndex >= totalCards - 1}
                  onClick={handleNext}
                  aria-label="Thẻ tiếp theo"
                  title="Thẻ tiếp theo"
                  className="flex size-8 cursor-pointer items-center justify-center rounded-full border border-border bg-background text-foreground-soft transition-colors hover:border-border-strong hover:bg-gallery hover:text-foreground disabled:cursor-not-allowed disabled:opacity-35"
                >
                  <ArrowRight className="size-4" strokeWidth={1.7} />
                </button>
              </div>

              {/* Thống kê tiến độ phiên học */}
              <p className="mt-8 text-center text-xs text-faint tabular-nums">
                Đã thuộc: {knownCount} · Cần ôn lại: {forgotCount} · Còn lại:{' '}
                {remainingCount}
              </p>
            </div>
          )
        )}
      </main>
    </div>
  );
}
