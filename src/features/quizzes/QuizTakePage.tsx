import { useCallback, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { AlertCircle, BookOpen, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';
import {
  useGetQuizForTakeQuery,
  useSubmitQuizAttemptMutation,
} from '@/features/library/quizzesApi';
import { getApiErrorMessage } from '@/types/api';
import { QuizTakeView } from './components/QuizTakeView';
import type { SubmitQuizPayload } from './types';

interface QuizTakeLocationState {
  backTo?: string;
  backLabel?: string;
}

function QuizTakeSkeleton() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <header className="h-14 border-b border-border bg-background px-4 sm:px-8">
        <div className="mx-auto flex h-full max-w-[1280px] items-center justify-between gap-4">
          <div className="h-6 w-52 animate-pulse rounded bg-gallery" />
          <div className="hidden h-2 w-48 animate-pulse rounded-full bg-gallery md:block" />
          <div className="h-9 w-36 animate-pulse rounded-full bg-gallery" />
        </div>
      </header>
      <main className="mx-auto grid w-full max-w-[1160px] flex-1 grid-cols-1 gap-6 px-4 py-7 sm:px-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="h-[460px] animate-pulse rounded-2xl border border-border bg-background" />
        <div className="hidden h-[360px] animate-pulse rounded-2xl border border-border bg-background lg:block" />
      </main>
    </div>
  );
}

export function QuizTakePage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const locationState = location.state as QuizTakeLocationState | null;

  const backTo = locationState?.backTo ?? '/library';
  const backLabel = locationState?.backLabel ?? 'Về Thư viện';

  const {
    data: quiz,
    isLoading,
    isError,
    isFetching,
    error,
    refetch,
  } = useGetQuizForTakeQuery(id ?? '', {
    skip: !id,
    refetchOnMountOrArgChange: true,
  });

  const [submitQuizAttempt, { isLoading: isSubmitting }] =
    useSubmitQuizAttemptMutation();

  const isCompletedRef = useRef(false);

  // Cảnh báo nếu người dùng đóng tab hoặc F5 giữa lúc đang làm bài
  useEffect(() => {
    if (!quiz || quiz.questions.length === 0) return;

    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      if (isCompletedRef.current) return;
      event.preventDefault();
      event.returnValue = '';
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [quiz]);

  const handleSubmit = useCallback(
    async (payload: SubmitQuizPayload) => {
      if (!quiz) return;

      try {
        const attempt = await submitQuizAttempt({
          quizId: quiz.id,
          payload,
        }).unwrap();

        isCompletedRef.current = true;
        toast.success(
          `Đã chấm xong: ${attempt.correctCount}/${attempt.totalCount} câu đúng (${attempt.accuracyPercent}%)`,
        );

        void navigate(`/quiz-attempts/${attempt.attemptId}`, {
          replace: true,
          state: {
            attempt,
            backTo,
            backLabel,
          },
        });
      } catch (err) {
        toast.error(
          getApiErrorMessage(err, 'Không thể nộp bài. Vui lòng thử lại.'),
        );
        throw err;
      }
    },
    [backLabel, backTo, navigate, quiz, submitQuizAttempt],
  );

  if (!id || isError) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-4 text-center">
        <div className="flex size-12 items-center justify-center rounded-full border border-[#fecaca] bg-[#fef2f2] text-destructive">
          <AlertCircle className="size-6" strokeWidth={1.8} />
        </div>
        <h1 className="mt-4 font-heading text-xl font-semibold text-foreground">
          Không thể mở bộ đề trắc nghiệm
        </h1>
        <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
          {getApiErrorMessage(
            error,
            'Bộ đề không tồn tại hoặc bạn không có quyền làm bộ đề riêng tư này.',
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
            to={backTo}
            className="inline-flex h-10 items-center justify-center rounded-full border border-border bg-background px-5 text-sm font-medium text-foreground-soft transition-colors hover:bg-gallery hover:text-foreground"
          >
            {backLabel}
          </Link>
        </div>
      </div>
    );
  }

  if (isLoading || !quiz) {
    return <QuizTakeSkeleton />;
  }

  if (quiz.questions.length === 0) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-4 text-center">
        <div className="flex size-12 items-center justify-center rounded-2xl bg-gallery text-muted-foreground">
          <BookOpen className="size-6" strokeWidth={1.7} />
        </div>
        <h1 className="mt-4 font-heading text-xl font-semibold text-foreground">
          Bộ đề chưa có câu hỏi nào
        </h1>
        <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
          Vui lòng thêm câu hỏi vào bộ đề trước khi bắt đầu làm bài.
        </p>
        <Link
          to={backTo}
          className="mt-6 inline-flex h-10 items-center justify-center rounded-full border border-border bg-background px-5 text-sm font-medium text-foreground-soft transition-colors hover:bg-gallery hover:text-foreground"
        >
          {backLabel}
        </Link>
      </div>
    );
  }

  return (
    <QuizTakeView
      key={quiz.id}
      quiz={quiz}
      backTo={backTo}
      isSubmitting={isSubmitting}
      onSubmit={handleSubmit}
    />
  );
}
