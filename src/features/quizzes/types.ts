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
