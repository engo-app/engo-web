import { baseApi } from '@/store/baseApi';
import type { ApiSuccessResponse } from '@/types/api';
import type { PaginatedResponse, QuizSummary } from './types';

export interface QueryQuizzesParams {
  search?: string;
  page?: number;
  limit?: number;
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

export const { useGetQuizzesQuery, useDeleteQuizMutation } = quizzesApi;
