import type { CefrLevel } from '@/features/user/meApi';
import { baseApi } from '@/store/baseApi';
import type { ApiSuccessResponse } from '@/types/api';
import type { GrammarTopicsResponse } from './types';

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
  }),
});

export const { useGetGrammarTopicsQuery } = grammarApi;
