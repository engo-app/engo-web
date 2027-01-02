import type {
  QuizAttemptDetail,
  QuizAttemptSummary,
  QuizTakeDetail,
  SubmitQuizPayload,
} from '@/features/quizzes/types';
import { baseApi } from '@/store/baseApi';
import type { ApiSuccessResponse } from '@/types/api';
import type { PaginatedResponse, QuizSummary, Visibility } from './types';

export interface QueryQuizzesParams {
  search?: string;
  page?: number;
  limit?: number;
}

export interface SubmitQuizAttemptArgs {
  quizId: string;
  payload: SubmitQuizPayload;
}

export type QuizQuestionType = 'MULTIPLE_CHOICE' | 'FILL_BLANK' | 'TRUE_FALSE';

export interface QuizQuestionOptionPayload {
  label: string;
  isCorrect: boolean;
}

export interface QuizQuestionInputPayload {
  type: QuizQuestionType;
  prompt: string;
  explanation?: string;
  answerData?: { acceptedAnswers: string[] };
  options?: QuizQuestionOptionPayload[];
}

export interface QuizSettingsJson {
  shuffleQuestions?: boolean;
  shuffleOptions?: boolean;
  showExplanationImmediately?: boolean;
}

export interface CreateQuizPayload {
  title: string;
  description?: string;
  visibility?: Visibility;
  timeLimitSec?: number;
  settingsJson?: QuizSettingsJson;
  questions: QuizQuestionInputPayload[];
}

export interface UpdateQuizPayload extends Partial<CreateQuizPayload> {
  id: string;
}

export interface QuizEditorOptionItem {
  id: string;
  position: number;
  label: string;
  isCorrect: boolean;
}

export interface QuizEditorQuestionItem {
  id: string;
  position: number;
  type: QuizQuestionType;
  prompt: string;
  explanation: string | null;
  answerData: { acceptedAnswers?: string[] } | null;
  options: QuizEditorOptionItem[];
}

export interface QuizEditorDetail {
  id: string;
  ownerId: string;
  isOwner: boolean;
  title: string;
  description: string | null;
  visibility: Visibility;
  timeLimitSec: number | null;
  settingsJson: QuizSettingsJson | null;
  questionCount: number;
  createdAt: string;
  updatedAt: string;
  questions: QuizEditorQuestionItem[];
}

export const quizzesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getQuizzes: builder.query<
      PaginatedResponse<QuizSummary>,
      QueryQuizzesParams | void
    >({
      query: (params) => ({
        url: '/quizzes',
        params: params ?? undefined,
      }),
      transformResponse: (
        response: ApiSuccessResponse<PaginatedResponse<QuizSummary>>,
      ) => response.data,
      providesTags: ['Quizzes'],
    }),

    getQuizById: builder.query<QuizEditorDetail, string>({
      query: (id) => `/quizzes/${id}`,
      transformResponse: (response: ApiSuccessResponse<QuizEditorDetail>) =>
        response.data,
      providesTags: (_result, _error, id) => [{ type: 'Quizzes', id }],
    }),

    createQuiz: builder.mutation<QuizEditorDetail, CreateQuizPayload>({
      query: (body) => ({
        url: '/quizzes',
        method: 'POST',
        body,
      }),
      transformResponse: (response: ApiSuccessResponse<QuizEditorDetail>) =>
        response.data,
      invalidatesTags: ['Quizzes'],
    }),

    updateQuiz: builder.mutation<QuizEditorDetail, UpdateQuizPayload>({
      query: ({ id, ...body }) => ({
        url: `/quizzes/${id}`,
        method: 'PATCH',
        body,
      }),
      transformResponse: (response: ApiSuccessResponse<QuizEditorDetail>) =>
        response.data,
      invalidatesTags: (_result, _error, { id }) => [
        'Quizzes',
        { type: 'Quizzes', id },
      ],
    }),

    getQuizForTake: builder.query<QuizTakeDetail, string>({
      query: (id) => `/quizzes/${id}/take`,
      transformResponse: (response: ApiSuccessResponse<QuizTakeDetail>) =>
        response.data,
      providesTags: (_result, _error, id) => [{ type: 'Quizzes', id }],
    }),

    submitQuizAttempt: builder.mutation<
      QuizAttemptDetail,
      SubmitQuizAttemptArgs
    >({
      query: ({ quizId, payload }) => ({
        url: `/quizzes/${quizId}/attempts`,
        method: 'POST',
        body: payload,
      }),
      transformResponse: (response: ApiSuccessResponse<QuizAttemptDetail>) =>
        response.data,
      invalidatesTags: (_result, _error, { quizId }) => [
        'StudySummary',
        'Me',
        'Quizzes',
        { type: 'Quizzes', id: quizId },
        { type: 'Quizzes', id: `attempts-${quizId}` },
      ],
    }),

    getQuizAttempts: builder.query<QuizAttemptSummary[], string>({
      query: (quizId) => `/quizzes/${quizId}/attempts`,
      transformResponse: (response: ApiSuccessResponse<QuizAttemptSummary[]>) =>
        response.data,
      providesTags: (_result, _error, quizId) => [
        { type: 'Quizzes', id: `attempts-${quizId}` },
      ],
    }),

    getQuizAttemptById: builder.query<QuizAttemptDetail, string>({
      query: (attemptId) => `/quiz-attempts/${attemptId}`,
      transformResponse: (response: ApiSuccessResponse<QuizAttemptDetail>) =>
        response.data,
    }),

    deleteQuiz: builder.mutation<{ message: string }, string>({
      query: (id) => ({
        url: `/quizzes/${id}`,
        method: 'DELETE',
      }),
      transformResponse: (response: ApiSuccessResponse<{ message: string }>) =>
        response.data,
      invalidatesTags: ['Quizzes'],
    }),
  }),
});

export const {
  useGetQuizzesQuery,
  useGetQuizByIdQuery,
  useCreateQuizMutation,
  useUpdateQuizMutation,
  useGetQuizForTakeQuery,
  useSubmitQuizAttemptMutation,
  useGetQuizAttemptsQuery,
  useGetQuizAttemptByIdQuery,
  useDeleteQuizMutation,
} = quizzesApi;
