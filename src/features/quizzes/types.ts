export type QuizQuestionType = 'MULTIPLE_CHOICE' | 'TRUE_FALSE' | 'FILL_BLANK';

export interface QuizTakeOption {
  id: string;
  position: number;
  label: string;
}

export interface QuizTakeQuestion {
  id: string;
  position: number;
  type: QuizQuestionType;
  prompt: string;
  options: QuizTakeOption[];
}

export interface QuizTakeDetail {
  id: string;
  lessonId?: string | null;
  title: string;
  description: string | null;
  timeLimitSec: number | null;
  questionCount: number;
  questions: QuizTakeQuestion[];
}

export interface QuizAnswerDraft {
  selectedOptionId?: string;
  textAnswer?: string;
}

export interface SubmitQuizAnswerPayload {
  questionId: string;
  selectedOptionId?: string;
  textAnswer?: string;
}

export interface SubmitQuizPayload {
  durationSec: number;
  answers: SubmitQuizAnswerPayload[];
}

export const QUIZ_TYPE_BADGE_LABELS: Record<QuizQuestionType, string> = {
  MULTIPLE_CHOICE: 'Trắc nghiệm · 1 điểm',
  TRUE_FALSE: 'Đúng / Sai · 1 điểm',
  FILL_BLANK: 'Điền khuyết · 1 điểm',
};

export interface GradedQuizOption {
  id: string;
  position: number;
  label: string;
  isCorrect: boolean;
}

export interface GradedQuizAnswerItem {
  questionId: string;
  position: number;
  type: QuizQuestionType;
  prompt: string;
  selectedOptionId: string | null;
  correctOptionId: string | null;
  userAnswer: string;
  correctAnswer: string;
  isCorrect: boolean;
  explanation: string | null;
  options?: GradedQuizOption[];
}

export interface QuizAttemptSummary {
  id: string;
  quizId: string;
  status: 'IN_PROGRESS' | 'SUBMITTED';
  score: number;
  totalScore: number;
  correctCount: number;
  totalCount: number;
  scorePercent: number;
  accuracyPercent: number;
  durationSec: number;
  startedAt: string;
  submittedAt: string | null;
}

export interface QuizAttemptDetail extends QuizAttemptSummary {
  attemptId: string;
  quizTitle: string;
  lessonId?: string | null;
  answers: GradedQuizAnswerItem[];
}
