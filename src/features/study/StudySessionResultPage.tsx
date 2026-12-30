import { useMemo } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { AlertCircle, RotateCcw } from 'lucide-react';
import { getApiErrorMessage } from '@/types/api';
import {
  mapSessionAnswersToReviewItems,
  TestResultView,
  type TestResultReviewItem,
} from './components/TestResultView';
import { useGetStudySessionByIdQuery } from './studyApi';

interface SessionResultLocationState {
  reviewItems?: TestResultReviewItem[];
  wrongCardIds?: string[];
  streakDays?: number | null;
}

function ResultSkeleton() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <header className="h-14 border-b border-border bg-background px-4 sm:px-8">
        <div className="mx-auto flex h-full max-w-[1280px] items-center justify-between gap-4">
          <div className="h-6 w-36 animate-pulse rounded bg-gallery" />
          <div className="h-8 w-44 animate-pulse rounded-full bg-gallery" />
        </div>
      </header>
      <main className="mx-auto w-full max-w-[920px] space-y-6 px-4 py-8 sm:px-6">
        <div className="h-32 animate-pulse rounded-3xl border border-border bg-background" />
        <div className="h-44 animate-pulse rounded-2xl border border-border bg-background" />
        <div className="h-44 animate-pulse rounded-2xl border border-border bg-background" />
      </main>
    </div>
  );
}

export function StudySessionResultPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const locationState = location.state as SessionResultLocationState | null;

  const {
    data: session,
    isLoading,
    isError,
    isFetching,
    error,
    refetch,
  } = useGetStudySessionByIdQuery(id ?? '', { skip: !id });

  const reviewItems = useMemo(() => {
    if (locationState?.reviewItems && locationState.reviewItems.length > 0) {
      return locationState.reviewItems;
    }
    return mapSessionAnswersToReviewItems(session?.answersJson);
  }, [locationState?.reviewItems, session?.answersJson]);

  const wrongCardIds = useMemo(() => {
    if (locationState?.wrongCardIds && locationState.wrongCardIds.length > 0) {
      return locationState.wrongCardIds;
    }
    if (!session?.answersJson) return [];
    return session.answersJson
      .filter((item) => !item.isCorrect && Boolean(item.cardId))
      .map((item) => item.cardId as string);
  }, [locationState?.wrongCardIds, session?.answersJson]);

  if (!id || isError) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-4 text-center">
        <div className="flex size-12 items-center justify-center rounded-full border border-[#fecaca] bg-[#fef2f2] text-destructive">
          <AlertCircle className="size-6" strokeWidth={1.8} />
        </div>
        <h1 className="mt-4 font-heading text-xl font-semibold text-foreground">
          Không thể tải kết quả bài làm
        </h1>
        <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
          {getApiErrorMessage(
            error,
            'Phiên học không tồn tại hoặc bạn không có quyền xem.',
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
            to="/home"
            className="inline-flex h-10 items-center justify-center rounded-full border border-border bg-background px-5 text-sm font-medium text-foreground-soft transition-colors hover:bg-gallery hover:text-foreground"
          >
            Về Tổng quan
          </Link>
        </div>
      </div>
    );
  }

  if (isLoading || !session) {
    return <ResultSkeleton />;
  }

  const backTo = session.setId ? `/sets/${session.setId}` : '/home';
  const retryAllTo = session.setId ? `/sets/${session.setId}/test` : undefined;
  const title = session.studySet?.title ?? 'Bài kiểm tra từ vựng';
  const scorePercent = Number(session.scorePercent) || 0;

  return (
    <TestResultView
      title={title}
      backTo={backTo}
      correctItems={session.correctItems}
      totalItems={session.totalItems}
      scorePercent={scorePercent}
      durationSec={session.durationSec}
      streakDays={locationState?.streakDays ?? session.currentStreak ?? null}
      items={reviewItems}
      retryAllTo={retryAllTo}
      onReviewWrong={
        session.setId && wrongCardIds.length > 0
          ? () =>
              void navigate(`/sets/${session.setId}/test`, {
                state: { reviewCardIds: wrongCardIds },
              })
          : undefined
      }
    />
  );
}
