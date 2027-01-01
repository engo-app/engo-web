import { useMemo } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { AlertCircle, RotateCcw } from 'lucide-react';
import { useGetQuizAttemptByIdQuery } from '@/features/library/quizzesApi';
import {
  TestResultView,
  type TestResultReviewItem,
} from '@/features/study/components/TestResultView';
import { getApiErrorMessage } from '@/types/api';
import type {
  GradedQuizAnswerItem,
  QuizAttemptDetail,
  QuizQuestionType,
} from './types';

interface QuizAttemptResultLocationState {
  attempt?: QuizAttemptDetail;
  backTo?: string;
  backLabel?: string;
}

const QUESTION_TYPE_LABELS: Record<QuizQuestionType, string> = {
  MULTIPLE_CHOICE: 'Trắc nghiệm',
  TRUE_FALSE: 'Đúng / Sai',
  FILL_BLANK: 'Điền khuyết',
};

const MCQ_LETTERS = ['A', 'B', 'C', 'D'] as const;

function mapQuizAnswersToReviewItems(
  answers: readonly GradedQuizAnswerItem[],
): TestResultReviewItem[] {
  return answers.map((item, idx) => {
    const canRenderMcqGrid =
      item.type === 'MULTIPLE_CHOICE' &&
      Array.isArray(item.options) &&
      item.options.length > 0 &&
      item.options.length <= 4;

    return {
      id: item.questionId || `quiz-ans-${idx + 1}`,
      index: idx + 1,
      typeLabel: QUESTION_TYPE_LABELS[item.type] ?? 'Câu hỏi trắc nghiệm',
      prompt: item.prompt,
      userAnswer: item.userAnswer || '(Chưa trả lời)',
      correctAnswer: item.correctAnswer,
      isCorrect: item.isCorrect,
      explanation: item.explanation ?? undefined,
      mcqOptions: canRenderMcqGrid
        ? item.options?.map((opt, optIdx) => ({
            letter: MCQ_LETTERS[optIdx] ?? 'D',
            text: opt.label,
            isCorrect: opt.isCorrect,
          }))
        : undefined,
    };
  });
}

function AttemptResultSkeleton() {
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

export function QuizAttemptResultPage() {
  const { attemptId } = useParams<{ attemptId: string }>();
  const location = useLocation();
  const locationState = location.state as QuizAttemptResultLocationState | null;

  const {
    data: fetchedAttempt,
    isLoading,
    isError,
    isFetching,
    error,
    refetch,
  } = useGetQuizAttemptByIdQuery(attemptId ?? '', { skip: !attemptId });

  const attempt = fetchedAttempt ?? locationState?.attempt ?? null;

  const reviewItems = useMemo(
    () => mapQuizAnswersToReviewItems(attempt?.answers ?? []),
    [attempt?.answers],
  );

  const backTo = locationState?.backTo ?? '/library';
  const backLabel = locationState?.backLabel ?? 'Về Thư viện';

  if (!attemptId || (isError && !attempt)) {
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
            'Lượt làm bài không tồn tại hoặc bạn không có quyền xem.',
          )}
        </p>
        <div className="mt-6 flex items-center gap-3">
          {attemptId && (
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
            to={backTo}
            className="inline-flex h-10 items-center justify-center rounded-full border border-border bg-background px-5 text-sm font-medium text-foreground-soft transition-colors hover:bg-gallery hover:text-foreground"
          >
            {backLabel}
          </Link>
        </div>
      </div>
    );
  }

  if (isLoading && !attempt) {
    return <AttemptResultSkeleton />;
  }

  if (!attempt) {
    return <AttemptResultSkeleton />;
  }

  return (
    <TestResultView
      title={attempt.quizTitle || 'Bộ đề trắc nghiệm'}
      backTo={backTo}
      backLabel={backLabel}
      correctItems={attempt.correctCount}
      totalItems={attempt.totalCount}
      scorePercent={Number(attempt.scorePercent) || attempt.accuracyPercent}
      durationSec={attempt.durationSec}
      items={reviewItems}
      retryAllTo={`/quizzes/${attempt.quizId}`}
    />
  );
}
