import { useCallback, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { AlertCircle, BookOpen, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';
import { useGetSetByIdQuery } from '@/features/library/setsApi';
import type { StudySetDetail } from '@/features/library/types';
import { getApiErrorMessage } from '@/types/api';
import { TestExamView } from './components/TestExamView';
import {
  mapGradedResultToReviewItems,
  TestResultView,
} from './components/TestResultView';
import { TestSetupView } from './components/TestSetupView';
import { useCreateStudySessionMutation } from './studyApi';
import {
  buildTestQuestions,
  toSessionAnswerItems,
  type TestConfig,
  type TestGradedResult,
  type TestQuestion,
} from './utils/testEngine';

export interface TestPageLocationState {
  reviewCardIds?: string[];
}

function TestSkeleton() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <header className="h-14 border-b border-border bg-background px-4 sm:px-8">
        <div className="mx-auto flex h-full max-w-[1280px] items-center justify-between gap-4">
          <div className="h-6 w-48 animate-pulse rounded bg-gallery" />
          <div className="h-6 w-24 animate-pulse rounded bg-gallery" />
        </div>
      </header>
      <main className="flex flex-1 items-center justify-center px-4 py-10">
        <div className="h-[420px] w-full max-w-[560px] animate-pulse rounded-3xl border border-border bg-background" />
      </main>
    </div>
  );
}

interface TestSessionFlowProps {
  studySet: StudySetDetail;
  initialReviewCardIds?: string[];
}

function TestSessionFlow({
  studySet,
  initialReviewCardIds,
}: TestSessionFlowProps) {
  const navigate = useNavigate();
  const [createStudySession, { isLoading: isSaving }] =
    useCreateStudySessionMutation();

  const initialWrongCards = useMemo(() => {
    if (!initialReviewCardIds || initialReviewCardIds.length === 0) return [];
    const idSet = new Set(initialReviewCardIds);
    return studySet.cards.filter((card) => idSet.has(card.id));
  }, [initialReviewCardIds, studySet.cards]);

  const defaultConfig: TestConfig = {
    questionCount: Math.min(10, studySet.cards.length),
    types: ['mcq', 'true_false', 'typing'],
    timeLimitMinutes: null,
  };

  const [config, setConfig] = useState<TestConfig>(() =>
    initialWrongCards.length > 0
      ? {
          questionCount: initialWrongCards.length,
          types: ['mcq', 'true_false', 'typing'],
          timeLimitMinutes: null,
        }
      : defaultConfig,
  );

  const [phase, setPhase] = useState<'setup' | 'exam' | 'fallback_result'>(
    () => (initialWrongCards.length > 0 ? 'exam' : 'setup'),
  );

  const [examSeedKey, setExamSeedKey] = useState(1);

  const [questions, setQuestions] = useState<TestQuestion[]>(() =>
    initialWrongCards.length > 0
      ? buildTestQuestions(
          initialWrongCards,
          {
            questionCount: initialWrongCards.length,
            types: ['mcq', 'true_false', 'typing'],
            timeLimitMinutes: null,
          },
          studySet.cards,
        )
      : [],
  );

  const [fallbackResult, setFallbackResult] = useState<TestGradedResult | null>(
    null,
  );

  const handleStartExam = useCallback(
    (nextConfig: TestConfig) => {
      const nextQuestions = buildTestQuestions(
        studySet.cards,
        nextConfig,
        studySet.cards,
      );
      setConfig(nextConfig);
      setQuestions(nextQuestions);
      setFallbackResult(null);
      setExamSeedKey((prev) => prev + 1);
      setPhase('exam');
    },
    [studySet.cards],
  );

  const handleSubmitExam = useCallback(
    async (graded: TestGradedResult) => {
      const reviewItems = mapGradedResultToReviewItems(graded);
      const wrongCardIds = graded.items
        .filter((item) => !item.isCorrect)
        .map((item) => item.question.cardId);

      try {
        const session = await createStudySession({
          setId: studySet.id,
          mode: 'TEST',
          totalItems: graded.totalItems,
          correctItems: graded.correctItems,
          durationSec: graded.durationSec,
          answers: toSessionAnswerItems(graded),
        }).unwrap();

        void navigate(`/study/sessions/${session.id}`, {
          replace: true,
          state: {
            reviewItems,
            wrongCardIds,
            streakDays: session.currentStreak ?? null,
          },
        });
      } catch (err) {
        toast.error(
          getApiErrorMessage(
            err,
            'Không thể lưu kết quả lên máy chủ — hiển thị kết quả tạm thời.',
          ),
        );
        setFallbackResult(graded);
        setPhase('fallback_result');
      }
    },
    [createStudySession, navigate, studySet.id],
  );

  const handleRetryWrongFromFallback = useCallback(() => {
    if (!fallbackResult) return;
    const wrongIdSet = new Set(
      fallbackResult.items
        .filter((item) => !item.isCorrect)
        .map((item) => item.question.cardId),
    );
    const wrongCards = studySet.cards.filter((card) => wrongIdSet.has(card.id));
    if (wrongCards.length === 0) return;

    const retryConfig: TestConfig = {
      questionCount: wrongCards.length,
      types: config.types,
      timeLimitMinutes: null,
    };
    setQuestions(buildTestQuestions(wrongCards, retryConfig, studySet.cards));
    setFallbackResult(null);
    setExamSeedKey((prev) => prev + 1);
    setPhase('exam');
  }, [config.types, fallbackResult, studySet.cards]);

  if (phase === 'exam') {
    return (
      <TestExamView
        key={examSeedKey}
        setId={studySet.id}
        setTitle={studySet.title}
        questions={questions}
        timeLimitMinutes={config.timeLimitMinutes}
        isSubmitting={isSaving}
        onSubmit={(graded) => void handleSubmitExam(graded)}
      />
    );
  }

  if (phase === 'fallback_result' && fallbackResult) {
    return (
      <TestResultView
        title={studySet.title}
        backTo={`/sets/${studySet.id}`}
        correctItems={fallbackResult.correctItems}
        totalItems={fallbackResult.totalItems}
        scorePercent={fallbackResult.scorePercent}
        durationSec={fallbackResult.durationSec}
        items={mapGradedResultToReviewItems(fallbackResult)}
        onRetryAll={() => setPhase('setup')}
        onReviewWrong={
          fallbackResult.wrongItems > 0
            ? handleRetryWrongFromFallback
            : undefined
        }
      />
    );
  }

  return (
    <TestSetupView
      setId={studySet.id}
      setTitle={studySet.title}
      totalCards={studySet.cards.length}
      initialConfig={config}
      onStart={handleStartExam}
    />
  );
}

export function TestPage() {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const locationState = location.state as TestPageLocationState | null;

  const {
    data: studySet,
    isLoading,
    isError,
    isFetching,
    error,
    refetch,
  } = useGetSetByIdQuery(id ?? '', { skip: !id });

  if (!id || isError) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-4 text-center">
        <div className="flex size-12 items-center justify-center rounded-full border border-[#fecaca] bg-[#fef2f2] text-destructive">
          <AlertCircle className="size-6" strokeWidth={1.8} />
        </div>
        <h1 className="mt-4 font-heading text-xl font-semibold text-foreground">
          Không thể mở bài kiểm tra
        </h1>
        <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
          {getApiErrorMessage(
            error,
            'Bộ thẻ có thể đã bị xóa hoặc bạn không có quyền truy cập.',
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
    return <TestSkeleton />;
  }

  if (studySet.cards.length === 0) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-4 text-center">
        <div className="flex size-12 items-center justify-center rounded-2xl bg-gallery text-muted-foreground">
          <BookOpen className="size-6" strokeWidth={1.7} />
        </div>
        <h1 className="mt-4 font-heading text-xl font-semibold text-foreground">
          Bộ thẻ chưa có thuật ngữ nào
        </h1>
        <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
          Hãy thêm ít nhất 1 thẻ từ vựng vào bộ thẻ trước khi bắt đầu kiểm tra.
        </p>
        <div className="mt-6 flex items-center gap-3">
          {studySet.isOwner && (
            <Link
              to={`/sets/${studySet.id}/edit`}
              className="inline-flex h-10 items-center justify-center rounded-full bg-brand px-5 text-sm font-semibold text-brand-foreground transition-opacity hover:opacity-92"
            >
              Thêm thẻ ngay
            </Link>
          )}
          <Link
            to={`/sets/${studySet.id}`}
            className="inline-flex h-10 items-center justify-center rounded-full border border-border bg-background px-5 text-sm font-medium text-foreground-soft transition-colors hover:bg-gallery hover:text-foreground"
          >
            Về bộ thẻ
          </Link>
        </div>
      </div>
    );
  }

  const reviewKey = locationState?.reviewCardIds?.join(',') ?? 'default';

  return (
    <TestSessionFlow
      key={`${studySet.id}:${reviewKey}`}
      studySet={studySet}
      initialReviewCardIds={locationState?.reviewCardIds}
    />
  );
}
