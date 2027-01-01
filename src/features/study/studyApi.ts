import { baseApi } from '@/store/baseApi';
import type { ApiSuccessResponse } from '@/types/api';
import type { CefrLevel } from '@/features/user/meApi';

export type ReviewRating = 'AGAIN' | 'HARD' | 'GOOD' | 'EASY';

export type CardProgressStatus = 'NEW' | 'LEARNING' | 'REVIEW' | 'MASTERED';

export type StudyMode = 'FLASHCARDS' | 'LEARN' | 'TEST' | 'MATCH' | 'REVIEW';

export interface CardProgressRecord {
  id: string;
  userId: string;
  cardId: string;
  status: CardProgressStatus;
  easeFactor: number;
  intervalDays: number;
  repetitions: number;
  dueAt: string;
  lastReviewedAt: string | null;
  correctCount: number;
  wrongCount: number;
  isStarred: boolean;
}

export interface ReviewCardPayload {
  cardId: string;
  rating: ReviewRating;
}

export interface ReviewCardResponse {
  progress: CardProgressRecord;
  currentStreak: number;
}

export interface DueTodayItem {
  progressId: string;
  cardId: string;
  status: CardProgressStatus;
  easeFactor: number;
  intervalDays: number;
  repetitions: number;
  dueAt: string;
  isStarred: boolean;
  card: {
    id: string;
    setId: string;
    term: string;
    definition: string;
    ipa: string | null;
    partOfSpeech: string | null;
    exampleSentence: string | null;
    note: string | null;
    studySet: {
      id: string;
      title: string;
      termLang: string;
      defLang: string;
    };
  };
  nextIntervals: Record<ReviewRating, number>;
}

export interface WeeklyDayItem {
  label: string;
  date: string;
  state: 'done' | 'today' | 'upcoming';
}

export interface ContinueSetItem {
  id: string;
  title: string;
  cardCount: number;
  masteredCount: number;
  learningCount?: number;
  progressPercent: number;
  cefrLevel: CefrLevel | null;
  lastStudiedAt: string | null;
}

export interface StudySummaryResponse {
  dueCount: number;
  masteredCount: number;
  accuracyPercent: number;
  currentStreak: number;
  weeklyDays?: WeeklyDayItem[];
  continueSets?: ContinueSetItem[];
}

export interface DueTodayResponse {
  totalDue: number;
  items: DueTodayItem[];
}

export interface SessionAnswerItem {
  cardId?: string;
  prompt: string;
  correctAnswer: string;
  userAnswer: string;
  isCorrect: boolean;
  explanation?: string;
}

export interface CreateStudySessionPayload {
  setId?: string;
  mode: StudyMode;
  totalItems: number;
  correctItems: number;
  durationSec?: number;
  answers?: SessionAnswerItem[];
}

export interface StudySessionDetail {
  id: string;
  userId: string;
  setId: string | null;
  mode: StudyMode;
  totalItems: number;
  correctItems: number;
  scorePercent: string | number;
  durationSec: number;
  answersJson: SessionAnswerItem[] | null;
  startedAt: string;
  endedAt: string;
  studySet: { id: string; title: string } | null;
  currentStreak?: number;
}

export const studyApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    reviewCard: builder.mutation<ReviewCardResponse, ReviewCardPayload>({
      query: (body) => ({
        url: '/study/review-card',
        method: 'POST',
        body,
      }),
      transformResponse: (response: ApiSuccessResponse<ReviewCardResponse>) =>
        response.data,
      invalidatesTags: ['Me', 'DueToday', 'StudySummary', 'Sets'],
    }),

    getDueToday: builder.query<
      DueTodayResponse,
      { setId?: string; limit?: number } | void
    >({
      query: (params) => ({
        url: '/study/due-today',
        params: params ?? undefined,
      }),
      transformResponse: (response: ApiSuccessResponse<DueTodayResponse>) =>
        response.data,
      providesTags: ['DueToday'],
    }),

    getStudySummary: builder.query<StudySummaryResponse, void>({
      query: () => '/study/summary',
      transformResponse: (response: ApiSuccessResponse<StudySummaryResponse>) =>
        response.data,
      providesTags: ['StudySummary'],
    }),

    toggleCardStar: builder.mutation<
      { cardId: string; isStarred: boolean },
      string
    >({
      query: (cardId) => ({
        url: `/study/cards/${cardId}/star`,
        method: 'PATCH',
      }),
      transformResponse: (
        response: ApiSuccessResponse<{ cardId: string; isStarred: boolean }>,
      ) => response.data,
      invalidatesTags: ['DueToday', 'Sets'],
    }),

    createStudySession: builder.mutation<
      StudySessionDetail,
      CreateStudySessionPayload
    >({
      query: (body) => ({
        url: '/study/sessions',
        method: 'POST',
        body,
      }),
      transformResponse: (response: ApiSuccessResponse<StudySessionDetail>) =>
        response.data,
      invalidatesTags: ['StudySummary', 'Sets', 'DueToday'],
    }),

    getStudySessionById: builder.query<StudySessionDetail, string>({
      query: (id) => `/study/sessions/${id}`,
      transformResponse: (response: ApiSuccessResponse<StudySessionDetail>) =>
        response.data,
    }),
  }),
});

export const {
  useReviewCardMutation,
  useGetDueTodayQuery,
  useGetStudySummaryQuery,
  useToggleCardStarMutation,
  useCreateStudySessionMutation,
  useGetStudySessionByIdQuery,
} = studyApi;
