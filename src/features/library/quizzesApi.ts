import type {
  QuizAttemptDetail,
  QuizAttemptSummary,
  QuizTakeDetail,
  SubmitQuizPayload,
} from '@/features/quizzes/types';
import { baseApi } from '@/store/baseApi';
import type { ApiSuccessResponse } from '@/types/api';
import type { PaginatedResponse, QuizSummary } from './types';

export interface QueryQuizzesParams {
  search?: string;
  page?: number;
  limit?: number;
}

export interface SubmitQuizAttemptArgs {
  quizId: string;
  payload: SubmitQuizPayload;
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
  useGetQuizForTakeQuery,
  useSubmitQuizAttemptMutation,
  useGetQuizAttemptsQuery,
  useGetQuizAttemptByIdQuery,
  useDeleteQuizMutation,
} = quizzesApi;
