import { useCallback, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AlertCircle, RotateCcw } from 'lucide-react';
import { useGetSetByIdQuery } from '@/features/library/setsApi';
import { getApiErrorMessage } from '@/types/api';
import {
  MatchBoardView,
  type MatchRoundResult,
} from './components/MatchBoardView';
import {
  useCreateStudySessionMutation,
  type SessionAnswerItem,
} from './studyApi';

export function MatchSkeleton() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <header className="h-14 border-b border-border bg-background px-4 sm:px-8">
        <div className="mx-auto flex h-full max-w-[1280px] items-center justify-between gap-4">
          <div className="h-6 w-40 animate-pulse rounded bg-gallery" />
          <div className="h-6 w-24 animate-pulse rounded bg-gallery" />
          <div className="h-8 w-32 animate-pulse rounded-full bg-gallery" />
        </div>
      </header>
      <main className="flex flex-1 flex-col items-center justify-center px-4 py-10 sm:px-6">
        <div className="grid w-full max-w-[920px] grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 md:gap-4">
          {Array.from({ length: 12 }).map((_, idx) => (
            <div
              key={idx}
              className="h-[116px] animate-pulse rounded-2xl border border-border bg-background"
            />
          ))}
        </div>
      </main>
    </div>
  );
}

export function MatchPage() {
  const { id } = useParams<{ id: string }>();
  const {
    data: studySet,
    isLoading,
    isError,
    isFetching,
    error,
    refetch,
  } = useGetSetByIdQuery(id ?? '', { skip: !id });

  const [createStudySession] = useCreateStudySessionMutation();
  const [sessionStreak, setSessionStreak] = useState<number | null>(null);

  const handleRoundComplete = useCallback(
    (result: MatchRoundResult) => {
      if (!studySet) return;

      const durationSec = Math.max(1, Math.round(result.elapsedMs / 1000));
      const answers: SessionAnswerItem[] = result.selectedCards.map((card) => {
        const hadWrong = result.wrongCardIds.includes(card.id);
        return {
          cardId: card.id,
          prompt: card.term,
          correctAnswer: card.definition,
          userAnswer: hadWrong
            ? 'Ghép nhầm trước khi đúng'
            : 'Ghép đúng ngay lần đầu',
          isCorrect: !hadWrong,
        };
      });
      const correctItems = answers.filter((item) => item.isCorrect).length;

      void createStudySession({
        setId: studySet.id,
        mode: 'MATCH',
        totalItems: result.totalPairs,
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
          // Không chặn màn tổng kết nếu lưu phiên học phụ thất bại
        });
    },
    [studySet, createStudySession],
  );

  if (!id || isError) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-4 text-center">
        <div className="flex size-12 items-center justify-center rounded-full border border-[#fecaca] bg-[#fef2f2] text-destructive">
          <AlertCircle className="size-6" strokeWidth={1.8} />
        </div>
        <h1 className="mt-4 font-heading text-xl font-semibold tracking-[-0.02em] text-foreground">
          Không thể tải bộ thẻ ghép cặp
        </h1>
        <p className="mt-1.5 max-w-[380px] text-sm text-muted-foreground">
          {getApiErrorMessage(
            error,
            'Bộ thẻ có thể đã bị xóa hoặc bạn chưa có quyền truy cập.',
          )}
        </p>
        <div className="mt-6 flex items-center gap-3">
          {id && (
            <button
              type="button"
              disabled={isFetching}
              onClick={() => void refetch()}
              className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              <RotateCcw className="size-4" />
              Thử lại
            </button>
          )}
          <Link
            to="/library"
            className="inline-flex h-10 items-center justify-center rounded-full border border-border bg-background px-5 text-sm font-medium text-foreground-soft transition-colors hover:bg-gallery hover:text-foreground"
          >
            Về Thư viện
          </Link>
        </div>
      </div>
    );
  }

  if (isLoading || !studySet) {
    return <MatchSkeleton />;
  }

  if (studySet.cards.length < 2) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-4 text-center">
        <h1 className="font-heading text-xl font-semibold tracking-[-0.02em] text-foreground">
          Cần ít nhất 2 thuật ngữ để chơi Ghép thẻ
        </h1>
        <p className="mt-2 max-w-[380px] text-sm text-muted-foreground">
          Hãy thêm thuật ngữ vào bộ thẻ này trước khi bắt đầu ghép cặp tính giờ.
        </p>
        <div className="mt-6 flex items-center gap-3">
          {studySet.isOwner && (
            <Link
              to={`/sets/${studySet.id}/edit`}
              className="inline-flex h-10 items-center justify-center rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
            >
              Chỉnh sửa bộ thẻ
            </Link>
          )}
          <Link
            to={`/sets/${studySet.id}`}
            className="inline-flex h-10 items-center justify-center rounded-full border border-border bg-background px-5 text-sm font-medium text-foreground-soft transition-colors hover:bg-gallery hover:text-foreground"
          >
            Về chi tiết bộ thẻ
          </Link>
        </div>
      </div>
    );
  }

  return (
    <MatchBoardView
      key={studySet.id}
      setId={studySet.id}
      setTitle={studySet.title}
      cards={studySet.cards}
      sessionStreak={sessionStreak}
      onRoundComplete={handleRoundComplete}
    />
  );
}
