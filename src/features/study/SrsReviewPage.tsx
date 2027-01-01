import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  BookOpen,
  Check,
  CheckCircle2,
  Flame,
  HelpCircle,
  Pencil,
  RotateCcw,
  Sparkles,
  Star,
  Volume2,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { useGetMeQuery } from '@/features/user/meApi';
import { cn } from '@/lib/utils';
import { getApiErrorMessage } from '@/types/api';
import { SrsInfoDialog } from './components/SrsInfoDialog';
import { formatSrsInterval, SrsRatingBar } from './components/SrsRatingBar';
import {
  useCreateStudySessionMutation,
  useGetDueTodayQuery,
  useReviewCardMutation,
  useToggleCardStarMutation,
  type CardProgressStatus,
  type DueTodayItem,
  type ReviewRating,
  type SessionAnswerItem,
} from './studyApi';
import {
  isSpeechSupported,
  speakText,
  stopSpeaking,
  type TtsAccent,
} from './utils/tts';

const SRS_GUIDE_DISMISSED_KEY = 'engo:srs-guide-dismissed';

const STATUS_BADGE: Record<
  CardProgressStatus,
  { label: string; className: string }
> = {
  NEW: {
    label: 'Mới',
    className: 'border-border bg-canvas text-muted-foreground',
  },
  LEARNING: {
    label: 'Đang học',
    className: 'border-brand/30 bg-brand-soft text-brand',
  },
  REVIEW: {
    label: 'Cần ôn',
    className: 'border-border-strong bg-gallery text-foreground',
  },
  MASTERED: {
    label: 'Đã thuộc',
    className: 'border-ok/30 bg-ok/5 text-ok',
  },
};

interface LastGradeFeedback {
  term: string;
  rating: ReviewRating;
  intervalDays: number;
}

const FEEDBACK_STYLES: Record<ReviewRating, string> = {
  AGAIN: 'border-[#ffdad6] bg-background text-destructive',
  HARD: 'border-brand/30 bg-brand-soft/70 text-brand',
  GOOD: 'border-border bg-background text-foreground-soft',
  EASY: 'border-ok/30 bg-ok/5 text-ok',
};

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (mins === 0) return `${secs} giây`;
  return `${mins}p ${secs}s`;
}

function renderHighlightedExample(sentence: string, term: string) {
  const cleanedTerm = term.trim();
  if (!cleanedTerm) return sentence;

  const escaped = cleanedTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`(${escaped})`, 'gi');
  const parts = sentence.split(regex);

  return parts.map((part, index) =>
    part.toLowerCase() === cleanedTerm.toLowerCase() ? (
      <mark
        key={`${part}-${index}`}
        className="rounded bg-brand-soft px-1 py-0.5 font-medium text-brand"
      >
        {part}
      </mark>
    ) : (
      <span key={`${part}-${index}`}>{part}</span>
    ),
  );
}

function SrsReviewSkeleton() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <header className="h-14 border-b border-border bg-background px-4 sm:px-8">
        <div className="mx-auto flex h-full max-w-[1280px] items-center justify-between gap-4">
          <div className="h-6 w-36 animate-pulse rounded bg-gallery" />
          <div className="hidden h-2 w-60 animate-pulse rounded-full bg-gallery md:block" />
          <div className="h-8 w-28 animate-pulse rounded-full bg-gallery" />
        </div>
      </header>
      <main className="flex flex-1 flex-col items-center justify-center px-4 sm:px-6">
        <div className="w-full max-w-[672px] space-y-4">
          <div className="h-[340px] w-full animate-pulse rounded-2xl border border-border bg-background" />
          <div className="h-12 w-full animate-pulse rounded-full bg-gallery" />
        </div>
      </main>
    </div>
  );
}

export function SrsReviewPage() {
  const [searchParams] = useSearchParams();
  const setId = searchParams.get('setId') ?? undefined;

  const { data: me } = useGetMeQuery();
  const {
    data: dueData,
    isError,
    isFetching,
    refetch,
  } = useGetDueTodayQuery(setId ? { setId } : undefined, {
    refetchOnMountOrArgChange: true,
  });

  const [reviewCard, { isLoading: isReviewing }] = useReviewCardMutation();
  const [toggleCardStar] = useToggleCardStarMutation();
  const [createStudySession] = useCreateStudySessionMutation();

  // Snapshot danh sách thẻ đến hạn 1 lần đầu phiên để tránh RTK Query refetch làm nhảy index giữa chừng
  const [sessionQueue, setSessionQueue] = useState<DueTodayItem[] | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isRevealed, setIsRevealed] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [dontShowGuideAgain, setDontShowGuideAgain] = useState(() => {
    if (typeof window === 'undefined') return false;
    try {
      return window.localStorage.getItem(SRS_GUIDE_DISMISSED_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [infoOpen, setInfoOpen] = useState(false);

  const handleToggleDontShowGuideAgain = (checked: boolean) => {
    setDontShowGuideAgain(checked);
    if (typeof window === 'undefined') return;
    try {
      if (checked) {
        window.localStorage.setItem(SRS_GUIDE_DISMISSED_KEY, '1');
      } else {
        window.localStorage.removeItem(SRS_GUIDE_DISMISSED_KEY);
      }
    } catch {
      // Bỏ qua nếu trình duyệt chặn localStorage (VD: Private mode)
    }
  };

  const [starredMap, setStarredMap] = useState<Record<string, boolean>>({});
  const [notesMap, setNotesMap] = useState<Record<string, string>>({});
  const [isEditingNote, setIsEditingNote] = useState(false);
  const [noteDraft, setNoteDraft] = useState('');

  const [sessionRatings, setSessionRatings] = useState<
    Record<string, ReviewRating>
  >({});
  const [ratingCounts, setRatingCounts] = useState<
    Record<ReviewRating, number>
  >({
    AGAIN: 0,
    HARD: 0,
    GOOD: 0,
    EASY: 0,
  });
  const [againIds, setAgainIds] = useState<string[]>([]);
  const [durationSec, setDurationSec] = useState(0);
  const [sessionStreak, setSessionStreak] = useState<number | null>(null);
  const [lastFeedback, setLastFeedback] = useState<LastGradeFeedback | null>(
    null,
  );

  const sessionStartRef = useRef<number>(0);
  const feedbackTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (sessionQueue === null && dueData) {
      setSessionQueue(dueData.items);
      if (dueData.items.length > 0 && !dontShowGuideAgain) {
        setInfoOpen(true);
      }
    }
  }, [sessionQueue, dueData, dontShowGuideAgain]);

  useEffect(() => {
    sessionStartRef.current = Date.now();
    return () => {
      stopSpeaking();
      if (feedbackTimerRef.current !== null) {
        window.clearTimeout(feedbackTimerRef.current);
      }
    };
  }, []);

  const queue = useMemo(() => sessionQueue ?? [], [sessionQueue]);
  const accent: TtsAccent = me?.profile?.ttsVoice ?? 'US';
  const totalCards = queue.length;
  const currentItem = queue[currentIndex] ?? null;

  // Đếm phân loại trạng thái các thẻ còn lại trong phiên (khớp góc phải Header Figma Frame 12)
  const queueStats = useMemo(() => {
    const remaining = isCompleted ? [] : queue.slice(currentIndex);
    let newCount = 0;
    let learningCount = 0;
    let reviewCount = 0;

    for (const item of remaining) {
      if (item.status === 'NEW') {
        newCount += 1;
      } else if (item.status === 'LEARNING') {
        learningCount += 1;
      } else {
        reviewCount += 1;
      }
    }

    return { newCount, learningCount, reviewCount };
  }, [queue, currentIndex, isCompleted]);

  const progressPercent =
    totalCards > 0
      ? Math.round(
          ((isCompleted ? totalCards : currentIndex + 1) / totalCards) * 100,
        )
      : 0;

  const handleSpeak = useCallback(() => {
    if (!currentItem) return;
    if (!isSpeechSupported()) {
      toast.info('Trình duyệt của bạn chưa hỗ trợ đọc phát âm TTS.');
      return;
    }
    speakText(currentItem.card.term, accent);
  }, [currentItem, accent]);

  const handleSpeakExample = useCallback(() => {
    if (!currentItem?.card.exampleSentence) return;
    if (!isSpeechSupported()) {
      toast.info('Trình duyệt của bạn chưa hỗ trợ đọc phát âm TTS.');
      return;
    }
    speakText(currentItem.card.exampleSentence, accent);
  }, [currentItem, accent]);

  const handleToggleStar = async () => {
    if (!currentItem) return;
    const cardId = currentItem.cardId;
    const prevValue = starredMap[cardId] ?? currentItem.isStarred;

    setStarredMap((prev) => ({ ...prev, [cardId]: !prevValue }));

    try {
      const updated = await toggleCardStar(cardId).unwrap();
      setStarredMap((prev) => ({ ...prev, [cardId]: updated.isStarred }));
      toast.success(
        updated.isStarred ? 'Đã đánh dấu sao thẻ' : 'Đã bỏ đánh dấu sao',
      );
    } catch (error) {
      setStarredMap((prev) => ({ ...prev, [cardId]: prevValue }));
      toast.error(
        getApiErrorMessage(error, 'Không thể cập nhật đánh dấu sao.'),
      );
    }
  };

  const handleOpenNoteEditor = () => {
    if (!currentItem) return;
    setNoteDraft(notesMap[currentItem.cardId] ?? currentItem.card.note ?? '');
    setIsEditingNote((prev) => {
      const next = !prev;
      if (next) {
        setIsRevealed(true);
      }
      return next;
    });
  };

  const handleSaveNote = () => {
    if (!currentItem) return;
    setNotesMap((prev) => ({
      ...prev,
      [currentItem.cardId]: noteDraft.trim(),
    }));
    setIsEditingNote(false);
    toast.success('Đã lưu ghi chú tạm cho phiên ôn tập');
  };

  const handleRate = useCallback(
    async (rating: ReviewRating) => {
      if (!currentItem || !isRevealed || isCompleted || isReviewing) return;
      stopSpeaking();

      try {
        const result = await reviewCard({
          cardId: currentItem.cardId,
          rating,
        }).unwrap();

        if (typeof result.currentStreak === 'number') {
          setSessionStreak(result.currentStreak);
        }

        const nextRatings: Record<string, ReviewRating> = {
          ...sessionRatings,
          [currentItem.cardId]: rating,
        };
        setSessionRatings(nextRatings);

        setRatingCounts((prev) => ({
          ...prev,
          [rating]: prev[rating] + 1,
        }));

        if (rating === 'AGAIN') {
          setAgainIds((prev) =>
            prev.includes(currentItem.cardId)
              ? prev
              : [...prev, currentItem.cardId],
          );
        }

        setIsEditingNote(false);

        // Phản hồi inline gọn nhẹ theo lịch hẹn thật trả về từ SM-2 backend
        setLastFeedback({
          term: currentItem.card.term,
          rating,
          intervalDays: result.progress.intervalDays,
        });
        if (feedbackTimerRef.current !== null) {
          window.clearTimeout(feedbackTimerRef.current);
        }
        feedbackTimerRef.current = window.setTimeout(() => {
          setLastFeedback(null);
          feedbackTimerRef.current = null;
        }, 2800);

        const isLastCard = currentIndex >= totalCards - 1;
        if (!isLastCard) {
          setIsRevealed(false);
          setCurrentIndex((prev) => prev + 1);
          return;
        }

        const finalDurationSec = Math.max(
          1,
          Math.round((Date.now() - sessionStartRef.current) / 1000),
        );
        setDurationSec(finalDurationSec);
        setIsCompleted(true);

        const answers: SessionAnswerItem[] = queue.map((item) => {
          const itemRating = nextRatings[item.cardId] ?? rating;
          return {
            cardId: item.cardId,
            prompt: item.card.term,
            correctAnswer: item.card.definition,
            userAnswer: itemRating,
            isCorrect: itemRating !== 'AGAIN',
          };
        });
        const correctItems = answers.filter((item) => item.isCorrect).length;

        void createStudySession({
          setId,
          mode: 'REVIEW',
          totalItems: queue.length,
          correctItems,
          durationSec: finalDurationSec,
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
      } catch (error) {
        toast.error(
          getApiErrorMessage(error, 'Không thể lưu kết quả ôn tập thẻ này.'),
        );
      }
    },
    [
      currentItem,
      isRevealed,
      isCompleted,
      isReviewing,
      reviewCard,
      sessionRatings,
      currentIndex,
      totalCards,
      queue,
      createStudySession,
      setId,
    ],
  );

  // Phím tắt: Space (hiện đáp án), 1–4 (chấm độ khó sau khi đã hiện đáp án)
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

      if (infoOpen || isCompleted || !currentItem || isReviewing) return;

      if (event.code === 'Space') {
        event.preventDefault();
        setIsRevealed((prev) => !prev);
        return;
      }

      if (!isRevealed) return;

      if (event.key === '1') {
        event.preventDefault();
        void handleRate('AGAIN');
      } else if (event.key === '2') {
        event.preventDefault();
        void handleRate('HARD');
      } else if (event.key === '3') {
        event.preventDefault();
        void handleRate('GOOD');
      } else if (event.key === '4') {
        event.preventDefault();
        void handleRate('EASY');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [infoOpen, isCompleted, currentItem, isRevealed, isReviewing, handleRate]);

  const startNewRound = (items: DueTodayItem[]) => {
    stopSpeaking();
    if (feedbackTimerRef.current !== null) {
      window.clearTimeout(feedbackTimerRef.current);
      feedbackTimerRef.current = null;
    }
    setSessionQueue(items);
    setCurrentIndex(0);
    setIsRevealed(false);
    setIsEditingNote(false);
    setIsCompleted(false);
    setSessionRatings({});
    setRatingCounts({ AGAIN: 0, HARD: 0, GOOD: 0, EASY: 0 });
    setAgainIds([]);
    setLastFeedback(null);
    sessionStartRef.current = Date.now();
  };

  const handleRetryAgainCards = () => {
    const missedItems = queue.filter((item) => againIds.includes(item.cardId));
    if (missedItems.length === 0) return;
    startNewRound(missedItems);
  };

  if (isError && sessionQueue === null) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-4 text-center">
        <div className="flex size-12 items-center justify-center rounded-full border border-[#fecaca] bg-[#fef2f2] text-destructive">
          <AlertCircle className="size-6" strokeWidth={1.8} />
        </div>
        <h1 className="mt-4 font-heading text-xl font-semibold tracking-[-0.02em] text-foreground">
          Không thể tải danh sách thẻ cần ôn
        </h1>
        <p className="mt-1.5 max-w-[380px] text-sm text-muted-foreground">
          Vui lòng kiểm tra kết nối mạng hoặc thử tải lại sau giây lát.
        </p>
        <div className="mt-6 flex items-center gap-3">
          <button
            type="button"
            disabled={isFetching}
            onClick={() => void refetch()}
            className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            <RotateCcw className="size-4" />
            {isFetching ? 'Đang tải...' : 'Thử lại'}
          </button>
          <Link
            to="/home"
            className="inline-flex h-10 items-center justify-center rounded-full border border-border bg-background px-5 text-sm font-medium text-foreground-soft transition-colors hover:bg-gallery hover:text-foreground"
          >
            Về trang tổng quan
          </Link>
        </div>
      </div>
    );
  }

  if (sessionQueue === null) {
    return <SrsReviewSkeleton />;
  }

  const nextBatchItems = dueData?.items ?? [];
  const currentNote = currentItem
    ? (notesMap[currentItem.cardId] ?? currentItem.card.note ?? '')
    : '';
  const isCurrentStarred = currentItem
    ? (starredMap[currentItem.cardId] ?? currentItem.isStarred)
    : false;
  const currentMeta = currentItem
    ? [currentItem.card.ipa, currentItem.card.partOfSpeech]
        .filter(Boolean)
        .join(' · ')
    : '';

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-foreground">
      {/* Focus Mode Header (Figma Frame 12) */}
      <header className="sticky top-0 z-40 h-14 border-b border-border bg-background">
        <div className="mx-auto grid h-full max-w-[1280px] grid-cols-2 items-center gap-4 px-4 sm:px-8 md:grid-cols-3">
          {/* Cột trái: Nút đóng + Tiêu đề */}
          <div className="flex items-center gap-3">
            <Link
              to="/home"
              aria-label="Đóng phiên ôn tập"
              title="Về trang tổng quan"
              className="flex size-8 shrink-0 items-center justify-center rounded-full border border-border bg-background text-foreground-soft transition-colors hover:border-border-strong hover:bg-gallery hover:text-foreground"
            >
              <X className="size-4" strokeWidth={1.7} />
            </Link>
            <span className="truncate text-[13px] font-medium tracking-[-0.01em] text-foreground">
              Ôn tập hôm nay
            </span>
          </div>

          {/* Cột giữa: Thanh tiến độ + X / Y thẻ */}
          <div className="hidden items-center justify-center gap-3 md:flex">
            <div className="h-1 w-full max-w-[252px] overflow-hidden rounded-full bg-gallery">
              <div
                className="h-full rounded-full bg-brand transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
              {totalCards === 0
                ? '0 / 0 thẻ'
                : `${isCompleted ? totalCards : currentIndex + 1} / ${totalCards} thẻ`}
            </span>
          </div>

          {/* Cột phải: Thống kê Mới · Đang học · Cần ôn + Nút ? giải thích SRS */}
          <div className="flex items-center justify-end gap-3">
            <p className="hidden text-xs text-muted-foreground tabular-nums sm:block">
              Mới: {queueStats.newCount} · Đang học: {queueStats.learningCount}{' '}
              · Cần ôn: {queueStats.reviewCount}
            </p>
            <button
              type="button"
              onClick={() => setInfoOpen(true)}
              aria-label="Tìm hiểu cách hoạt động của SRS"
              className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-brand/30 bg-brand-soft/70 px-3 text-xs font-medium text-brand transition-colors hover:border-brand/50 hover:bg-brand-soft"
            >
              <HelpCircle className="size-3.5" strokeWidth={1.8} />
              <span className="hidden sm:inline">SRS là gì?</span>
            </button>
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
          {totalCards === 0
            ? '0 / 0 thẻ'
            : `${isCompleted ? totalCards : currentIndex + 1} / ${totalCards} thẻ`}
        </span>
      </div>

      {/* Main Content */}
      <main
        className={cn(
          'flex flex-1 flex-col items-center justify-start px-4 pb-6 transition-[padding] duration-200 sm:justify-center sm:px-6 sm:py-10',
          isRevealed ? 'pt-15' : 'pt-20',
        )}
      >
        {totalCards === 0 ? (
          /* Trạng thái trống khi hôm nay chưa có thẻ nào đến hạn */
          <section className="w-full max-w-[520px] rounded-2xl border border-border bg-background p-8 text-center shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
            <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-brand-soft text-brand">
              <Sparkles className="size-7" strokeWidth={1.8} />
            </div>

            <h1 className="mt-4 font-heading text-2xl font-semibold tracking-[-0.025em] text-foreground">
              Không có thẻ nào đến hạn hôm nay!
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Các từ bạn đã học đang được thuật toán SM-2 hẹn lịch cho những
              ngày tới. Hãy mở một bộ thẻ trong Thư viện để học thêm từ mới nhé.
            </p>

            <div className="mt-6 flex flex-col gap-2.5">
              <Link
                to="/library"
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
              >
                <BookOpen className="size-4" />
                Đi tới Thư viện học thêm
              </Link>
              <Link
                to="/home"
                className="inline-flex h-11 w-full items-center justify-center rounded-full border border-border bg-background px-6 text-sm font-medium text-foreground-soft transition-colors hover:bg-gallery hover:text-foreground"
              >
                Về trang tổng quan
              </Link>
            </div>
          </section>
        ) : isCompleted || !currentItem ? (
          /* Màn hình hoàn thành khi ôn hết thẻ trong phiên */
          <section className="w-full max-w-[520px] rounded-2xl border border-border bg-background p-8 text-center shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
            <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-brand-soft text-brand">
              <CheckCircle2 className="size-7" strokeWidth={1.8} />
            </div>

            <h1 className="mt-4 font-heading text-2xl font-semibold tracking-[-0.025em] text-foreground">
              Bạn đã hoàn thành ôn tập hôm nay!
            </h1>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Đã ôn xong{' '}
              <strong className="text-foreground">{totalCards}</strong> thẻ đến
              hạn trong{' '}
              <strong className="text-foreground">
                {formatDuration(durationSec)}
              </strong>
              .
            </p>

            <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-brand/30 bg-brand-soft px-3.5 py-1 text-xs font-medium text-brand">
              <Flame className="size-3.5 fill-brand" />
              {sessionStreak !== null && sessionStreak > 0
                ? `Chuỗi học liên tiếp: ${sessionStreak} ngày`
                : 'Giữ vững nhịp ôn tập SRS mỗi ngày'}
            </div>

            <div className="mt-6 grid grid-cols-4 gap-2 rounded-xl border border-border bg-canvas p-4 tabular-nums">
              <div>
                <p className="font-heading text-xl font-semibold text-destructive">
                  {ratingCounts.AGAIN}
                </p>
                <p className="mt-0.5 text-[11px] text-muted-foreground">Quên</p>
              </div>
              <div>
                <p className="font-heading text-xl font-semibold text-foreground">
                  {ratingCounts.HARD}
                </p>
                <p className="mt-0.5 text-[11px] text-muted-foreground">Khó</p>
              </div>
              <div>
                <p className="font-heading text-xl font-semibold text-foreground">
                  {ratingCounts.GOOD}
                </p>
                <p className="mt-0.5 text-[11px] text-muted-foreground">Tốt</p>
              </div>
              <div>
                <p className="font-heading text-xl font-semibold text-ok">
                  {ratingCounts.EASY}
                </p>
                <p className="mt-0.5 text-[11px] text-muted-foreground">Dễ</p>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-2.5">
              {againIds.length > 0 && (
                <button
                  type="button"
                  onClick={handleRetryAgainCards}
                  className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-brand px-6 text-sm font-medium text-brand-foreground transition-colors hover:bg-brand-hover"
                >
                  <RotateCcw className="size-4" />
                  Ôn lại {againIds.length} thẻ vừa quên
                </button>
              )}

              {!isFetching && nextBatchItems.length > 0 && (
                <button
                  type="button"
                  onClick={() => startNewRound(nextBatchItems)}
                  className={cn(
                    'inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full px-6 text-sm font-medium transition-colors',
                    againIds.length === 0
                      ? 'bg-primary text-primary-foreground hover:opacity-90'
                      : 'border border-border bg-background text-foreground hover:bg-gallery',
                  )}
                >
                  <RotateCcw className="size-4" />
                  Ôn tiếp đợt kế tiếp ({nextBatchItems.length} thẻ)
                </button>
              )}

              <Link
                to="/home"
                className={cn(
                  'inline-flex h-11 w-full items-center justify-center rounded-full px-6 text-sm font-medium transition-colors',
                  againIds.length === 0 &&
                    (isFetching || nextBatchItems.length === 0)
                    ? 'bg-primary text-primary-foreground hover:opacity-90'
                    : 'border border-border bg-background text-foreground-soft hover:bg-gallery hover:text-foreground',
                )}
              >
                Về trang tổng quan
              </Link>

              <Link
                to="/library"
                className="inline-flex h-11 w-full items-center justify-center rounded-full border border-border bg-background px-6 text-sm font-medium text-foreground-soft transition-colors hover:bg-gallery hover:text-foreground"
              >
                Đi tới Thư viện
              </Link>
            </div>
          </section>
        ) : (
          <div className="flex w-full max-w-[672px] flex-col gap-3.5 sm:gap-5">
            {/* Dòng phản hồi inline cố định chiều cao sau khi chấm thẻ trước */}
            <div className="flex min-h-[24px] items-center justify-center sm:min-h-[28px]">
              {lastFeedback && (
                <div
                  role="status"
                  aria-live="polite"
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs transition-opacity',
                    FEEDBACK_STYLES[lastFeedback.rating],
                  )}
                >
                  {lastFeedback.rating === 'AGAIN' ? (
                    <RotateCcw className="size-3 shrink-0" strokeWidth={2} />
                  ) : (
                    <Check className="size-3 shrink-0" strokeWidth={2.2} />
                  )}
                  <span>
                    <strong className="font-medium">
                      “{lastFeedback.term}”
                    </strong>{' '}
                    ·{' '}
                    {lastFeedback.rating === 'AGAIN'
                      ? 'Reset chuỗi nhớ, hẹn ôn lại sớm'
                      : `Hẹn gặp lại sau ${formatSrsInterval(lastFeedback.intervalDays)}`}
                  </span>
                </div>
              )}
            </div>

            {/* Thẻ ôn tập chính (Figma Frame 12) */}
            <article className="flex w-full flex-col gap-5 rounded-2xl border border-border bg-background p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] sm:gap-7 sm:p-9">
              {/* Top bar: Tên bộ thẻ + Badge trạng thái | Loa · Sao · Ghi chú */}
              <div className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 flex-wrap items-center gap-2">
                  <span className="truncate text-xs text-muted-foreground">
                    Từ bộ: {currentItem.card.studySet.title}
                  </span>
                  <span
                    className={cn(
                      'inline-flex shrink-0 items-center rounded-full border px-2 py-0.5 text-[11px] font-medium',
                      STATUS_BADGE[currentItem.status].className,
                    )}
                  >
                    {STATUS_BADGE[currentItem.status].label}
                  </span>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={handleSpeak}
                    aria-label="Phát âm từ"
                    title="Nghe phát âm"
                    className="flex size-8 cursor-pointer items-center justify-center rounded-full border border-border bg-background text-foreground-soft transition-colors hover:border-border-strong hover:bg-gallery hover:text-foreground"
                  >
                    <Volume2 className="size-4" strokeWidth={1.7} />
                  </button>

                  <button
                    type="button"
                    onClick={() => void handleToggleStar()}
                    aria-label={
                      isCurrentStarred
                        ? 'Bỏ đánh dấu sao'
                        : 'Đánh dấu sao từ vựng'
                    }
                    aria-pressed={isCurrentStarred}
                    title={
                      isCurrentStarred ? 'Bỏ đánh dấu sao' : 'Đánh dấu sao'
                    }
                    className={cn(
                      'flex size-8 cursor-pointer items-center justify-center rounded-full border transition-colors',
                      isCurrentStarred
                        ? 'border-brand/40 bg-brand-soft text-brand'
                        : 'border-border bg-background text-foreground-soft hover:border-border-strong hover:bg-gallery hover:text-foreground',
                    )}
                  >
                    <Star
                      className={cn('size-4', isCurrentStarred && 'fill-brand')}
                      strokeWidth={1.7}
                    />
                  </button>

                  <button
                    type="button"
                    onClick={handleOpenNoteEditor}
                    aria-label="Chỉnh sửa ghi chú"
                    aria-expanded={isEditingNote}
                    title="Ghi chú cá nhân"
                    className={cn(
                      'flex size-8 cursor-pointer items-center justify-center rounded-full border transition-colors',
                      isEditingNote
                        ? 'border-foreground bg-primary text-primary-foreground'
                        : 'border-border bg-background text-foreground-soft hover:border-border-strong hover:bg-gallery hover:text-foreground',
                    )}
                  >
                    <Pencil className="size-3.5" strokeWidth={1.7} />
                  </button>
                </div>
              </div>

              {/* Phần câu hỏi: Từ vựng + IPA · Từ loại */}
              <div className="space-y-2 py-2">
                <h1 className="font-heading text-3xl leading-[1.2] font-semibold tracking-[-0.03em] break-words text-foreground sm:text-[44px]">
                  {currentItem.card.term}
                </h1>
                {currentMeta && (
                  <p className="text-sm text-muted-foreground">{currentMeta}</p>
                )}
              </div>

              {/* Phần đáp án (chỉ mở sau khi bấm Hiện đáp án hoặc Space) */}
              {isRevealed ? (
                <>
                  <hr className="border-t border-border" />

                  <div className="space-y-5">
                    <div className="space-y-2">
                      <h2 className="font-heading text-2xl leading-[1.2] font-semibold tracking-[-0.03em] break-words text-foreground sm:text-[32px]">
                        {currentItem.card.definition}
                      </h2>
                      {currentItem.card.exampleSentence && (
                        <div className="flex items-start gap-2.5 pt-1.5">
                          <button
                            type="button"
                            onClick={handleSpeakExample}
                            aria-label="Phát âm câu ví dụ"
                            title="Nghe câu ví dụ"
                            className="flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full border border-border bg-canvas text-foreground-soft transition-colors hover:border-border-strong hover:bg-gallery hover:text-foreground"
                          >
                            <Volume2 className="size-3.5" strokeWidth={1.7} />
                          </button>
                          <p className="text-[14px] leading-7 text-foreground">
                            {renderHighlightedExample(
                              currentItem.card.exampleSentence,
                              currentItem.card.term,
                            )}
                          </p>
                        </div>
                      )}
                    </div>

                    {isEditingNote ? (
                      <div className="flex flex-col gap-2 rounded-2xl border border-border bg-canvas p-3 sm:flex-row sm:items-center">
                        <input
                          type="text"
                          value={noteDraft}
                          onChange={(event) => setNoteDraft(event.target.value)}
                          onKeyDown={(event) => {
                            if (event.key === 'Enter') {
                              event.preventDefault();
                              handleSaveNote();
                            }
                          }}
                          placeholder="Nhập mẹo ghi nhớ hoặc collocation của bạn..."
                          className="h-9 flex-1 rounded-lg border border-input bg-background px-3 text-xs text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={handleSaveNote}
                          className="inline-flex h-9 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-primary px-4 text-xs font-medium text-primary-foreground hover:opacity-90"
                        >
                          <Check className="size-3.5" />
                          Lưu ghi chú
                        </button>
                      </div>
                    ) : (
                      currentNote && (
                        <div className="rounded-2xl border border-border bg-canvas px-4 py-3 text-xs leading-relaxed">
                          <span className="font-medium text-foreground">
                            Ghi chú của bạn:{' '}
                          </span>
                          <span className="text-foreground-soft">
                            {currentNote}
                          </span>
                        </div>
                      )
                    )}
                  </div>
                </>
              ) : (
                <div className="rounded-xl border border-dashed border-border bg-canvas/70 px-4 py-8 text-center">
                  <p className="text-sm text-muted-foreground">
                    Thử nhớ lại nghĩa tiếng Việt và cách dùng của từ này trước
                    khi lật đáp án.
                  </p>
                  <p className="mt-1.5 text-xs text-faint">
                    Nhấn phím <kbd className="font-mono">Space</kbd> hoặc bấm
                    nút bên dưới
                  </p>
                </div>
              )}
            </article>

            {/* Khu vực hành động phía dưới thẻ */}
            {isRevealed ? (
              <SrsRatingBar
                nextIntervals={currentItem.nextIntervals}
                disabled={isReviewing}
                onRate={(rating) => void handleRate(rating)}
              />
            ) : (
              <div className="space-y-3">
                <button
                  type="button"
                  onClick={() => setIsRevealed(true)}
                  className="flex h-12 w-full cursor-pointer items-center justify-center rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
                >
                  Hiện đáp án
                </button>
                <p className="hidden text-center text-xs text-faint sm:block">
                  Phím tắt: Space (Hiện đáp án)
                </p>
              </div>
            )}
          </div>
        )}
      </main>

      <SrsInfoDialog
        open={infoOpen}
        dontShowAgain={dontShowGuideAgain}
        onToggleDontShowAgain={handleToggleDontShowGuideAgain}
        onClose={() => setInfoOpen(false)}
      />
    </div>
  );
}
