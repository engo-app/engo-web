import type { CefrLevel } from '@/features/user/meApi';
import { baseApi } from '@/store/baseApi';
import type { ApiSuccessResponse } from '@/types/api';
import type {
  GrammarLessonCompleteResponse,
  GrammarLessonDetailResponse,
  GrammarTopicsResponse,
} from './types';

export interface QueryGrammarTopicsParams {
  cefrLevel?: CefrLevel;
  search?: string;
}

export const grammarApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getGrammarTopics: builder.query<
      GrammarTopicsResponse,
      QueryGrammarTopicsParams | void
    >({
      query: (params) => ({
        url: '/grammar/topics',
        params: params ?? undefined,
      }),
      transformResponse: (
        response: ApiSuccessResponse<GrammarTopicsResponse>,
      ) => response.data,
      providesTags: ['Grammar'],
    }),

    getGrammarLesson: builder.query<GrammarLessonDetailResponse, string>({
      query: (slugOrId) => `/grammar/lessons/${slugOrId}`,
      transformResponse: (
        response: ApiSuccessResponse<GrammarLessonDetailResponse>,
      ) => response.data,
      providesTags: (_result, _error, slugOrId) => [
        { type: 'Grammar', id: slugOrId },
      ],
    }),

    markLessonCompleted: builder.mutation<
      GrammarLessonCompleteResponse,
      { lessonId: string; slug: string }
    >({
      query: ({ lessonId }) => ({
        url: `/grammar/lessons/${lessonId}/complete`,
        method: 'POST',
      }),
      transformResponse: (
        response: ApiSuccessResponse<GrammarLessonCompleteResponse>,
      ) => response.data,
      invalidatesTags: (_result, _error, { lessonId, slug }) => [
        'Grammar',
        { type: 'Grammar', id: slug },
        { type: 'Grammar', id: lessonId },
        'Me',
        'StudySummary',
      ],
    }),

    unmarkLessonCompleted: builder.mutation<
      GrammarLessonCompleteResponse,
      { lessonId: string; slug: string }
    >({
      query: ({ lessonId }) => ({
        url: `/grammar/lessons/${lessonId}/complete`,
        method: 'DELETE',
      }),
      transformResponse: (
        response: ApiSuccessResponse<GrammarLessonCompleteResponse>,
      ) => response.data,
      invalidatesTags: (_result, _error, { lessonId, slug }) => [
        'Grammar',
        { type: 'Grammar', id: slug },
        { type: 'Grammar', id: lessonId },
        'Me',
        'StudySummary',
      ],
    }),
  }),
});

export const {
  useGetGrammarTopicsQuery,
  useGetGrammarLessonQuery,
  useMarkLessonCompletedMutation,
  useUnmarkLessonCompletedMutation,
} = grammarApi;
