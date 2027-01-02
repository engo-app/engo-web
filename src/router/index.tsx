import {
  AdminRoute,
  GuestOnlyRoute,
  ProtectedRoute,
} from '@/components/layout/RouteGuards';
import { AuthPage } from '@/features/auth/AuthPage';
import { ForgotPasswordPage } from '@/features/auth/ForgotPasswordPage';
import { ResetPasswordPage } from '@/features/auth/ResetPasswordPage';
import { VerifyEmailPage } from '@/features/auth/VerifyEmailPage';
import { createBrowserRouter, Link } from 'react-router-dom';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { WorkspaceLayout } from '@/components/layout/WorkspaceLayout';
import { buttonVariants } from '@/components/ui/button';
import { HomePage } from '@/features/home/HomePage';
import { LandingPage } from '@/features/landing/LandingPage';
import { OnboardingPage } from '@/features/onboarding/OnboardingPage';
import { LibraryPage } from '@/features/library/LibraryPage';
import { SetEditorPage } from '@/features/sets/SetEditorPage';
import { SettingsPage } from '@/features/settings/SettingsPage';
import { FlashcardsPage } from '@/features/study/FlashcardsPage';
import { LearnPage } from '@/features/study/LearnPage';
import { SrsReviewPage } from '@/features/study/SrsReviewPage';
import { SetDetailPage } from '@/features/sets/SetDetailPage';
import { MatchPage } from '@/features/study/MatchPage';
import { GrammarLessonPage } from '@/features/grammar/GrammarLessonPage';
import { GrammarListPage } from '@/features/grammar/GrammarListPage';
import { TestPage } from '@/features/study/TestPage';
import { StudySessionResultPage } from '@/features/study/StudySessionResultPage';
import { QuizTakePage } from '@/features/quizzes/QuizTakePage';
import { QuizAttemptResultPage } from '@/features/quizzes/QuizAttemptResultPage';
import { QuizEditorPage } from '@/features/quizzes/QuizEditorPage';

function ComingSoonPage({ title }: { title: string }) {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-4 text-center">
      <h1 className="font-heading text-2xl font-semibold tracking-[-0.02em] text-foreground">
        {title}
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Tính năng sắp ra mắt — cảm ơn bạn đã đồng hành cùng Engo.
      </p>
      <Link
        to="/home"
        className={`${buttonVariants({ variant: 'outline' })} mt-6`}
      >
        Về trang tổng quan
      </Link>
    </div>
  );
}

function NotFoundPage() {
  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center bg-canvas px-4 text-center">
      <p className="rounded-full border border-border bg-background px-3 py-1 text-xs font-semibold text-muted-foreground tabular-nums">
        404
      </p>
      <h1 className="mt-4 font-heading text-2xl font-semibold tracking-[-0.02em] text-foreground">
        Không tìm thấy trang này
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Đường dẫn bạn truy cập không tồn tại hoặc đã được di chuyển.
      </p>
      <Link
        to="/home"
        className={`${buttonVariants({ variant: 'default' })} mt-6 rounded-full px-5`}
      >
        Về trang tổng quan
      </Link>
    </div>
  );
}

export const router = createBrowserRouter([
  {
    element: <PublicLayout />,
    children: [
      {
        path: '/',
        element: <LandingPage />,
      },
      {
        path: '/verify-email',
        element: <VerifyEmailPage />,
      },
      {
        element: <GuestOnlyRoute />,
        children: [
          {
            path: '/login',
            element: <AuthPage mode="login" />,
          },
          {
            path: '/register',
            element: <AuthPage mode="register" />,
          },
          {
            path: '/forgot-password',
            element: <ForgotPasswordPage />,
          },
          {
            path: '/reset-password',
            element: <ResetPasswordPage />,
          },
        ],
      },
    ],
  },
  {
    element: <ProtectedRoute requireOnboarding={false} />,
    children: [
      {
        path: '/onboarding',
        element: <OnboardingPage />,
      },
    ],
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        path: '/sets/:id/flashcards',
        element: <FlashcardsPage />,
      },
      {
        path: '/sets/:id/learn',
        element: <LearnPage />,
      },
      {
        path: '/sets/:id/match',
        element: <MatchPage />,
      },
      {
        path: '/sets/:id/test',
        element: <TestPage />,
      },
      {
        path: '/study/sessions/:id',
        element: <StudySessionResultPage />,
      },
      {
        path: '/quizzes/:id',
        element: <QuizTakePage />,
      },
      {
        path: '/quiz-attempts/:attemptId',
        element: <QuizAttemptResultPage />,
      },
      {
        path: '/review',
        element: <SrsReviewPage />,
      },
      {
        element: <WorkspaceLayout />,
        children: [
          {
            path: '/home',
            element: <HomePage />,
          },
          {
            path: '/library',
            element: <LibraryPage />,
          },
          {
            path: '/sets/new',
            element: <SetEditorPage mode="create" />,
          },
          {
            path: '/sets/:id',
            element: <SetDetailPage />,
          },
          {
            path: '/sets/:id/edit',
            element: <SetEditorPage mode="edit" />,
          },
          {
            path: '/quizzes/new',
            element: <QuizEditorPage mode="create" />,
          },
          {
            path: '/quizzes/:id/edit',
            element: <QuizEditorPage mode="edit" />,
          },
          {
            path: '/grammar',
            element: <GrammarListPage />,
          },
          {
            path: '/grammar/:slug',
            element: <GrammarLessonPage />,
          },
          {
            path: '/explore',
            element: <ComingSoonPage title="Khám phá cộng đồng" />,
          },
          {
            path: '/notes',
            element: <ComingSoonPage title="Sổ ghi chú cá nhân" />,
          },
          {
            path: '/settings',
            element: <SettingsPage />,
          },
          {
            path: '/ai/generate',
            element: <ComingSoonPage title="AI Studio" />,
          },
        ],
      },
    ],
  },
  {
    element: <AdminRoute />,
    children: [
      {
        path: '/admin',
        element: <ComingSoonPage title="Quản trị hệ thống Admin" />,
      },
    ],
  },
  {
    path: '*',
    element: <NotFoundPage />,
  },
]);
