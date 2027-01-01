import type { CefrLevel } from '@/features/user/meApi';
import { baseApi } from '@/store/baseApi';
import type { ApiSuccessResponse } from '@/types/api';
import type {
  CategoryItem,
  PaginatedResponse,
  StudySetDetail,
  StudySetSummary,
  Visibility,
} from './types';

export interface QuerySetsParams {
  search?: string;
  folderId?: string;
  categoryId?: string;
  cefrLevel?: CefrLevel;
  page?: number;
  limit?: number;
}

export interface CardInputPayload {
  id?: string;
  term: string;
  definition: string;
  ipa?: string;
  partOfSpeech?: string;
  exampleSentence?: string;
  imageUrl?: string;
  note?: string;
}

export interface CreateSetPayload {
  title: string;
  description?: string;
  categoryId?: string;
  folderId?: string;
  cefrLevel?: CefrLevel;
  visibility?: Visibility;
  cards: CardInputPayload[];
}

export interface UpdateSetPayload extends Partial<
  Omit<CreateSetPayload, 'folderId'>
> {
  id: string;
}

export const setsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getCategories: builder.query<CategoryItem[], void>({
      query: () => '/categories',
      transformResponse: (response: ApiSuccessResponse<CategoryItem[]>) =>
        response.data,
      providesTags: ['Categories'],
    }),

    getSets: builder.query<
      PaginatedResponse<StudySetSummary>,
      QuerySetsParams | void
    >({
      query: (params) => ({
        url: '/sets',
        params: params ?? undefined,
      }),
      transformResponse: (
        response: ApiSuccessResponse<PaginatedResponse<StudySetSummary>>,
      ) => response.data,
      providesTags: ['Sets'],
    }),

    getSetById: builder.query<StudySetDetail, string>({
      query: (id) => `/sets/${id}`,
      transformResponse: (response: ApiSuccessResponse<StudySetDetail>) =>
        response.data,
      providesTags: (_result, _error, id) => [{ type: 'Sets', id }],
    }),

    createSet: builder.mutation<StudySetDetail, CreateSetPayload>({
      query: (body) => ({
        url: '/sets',
        method: 'POST',
        body,
      }),
      transformResponse: (response: ApiSuccessResponse<StudySetDetail>) =>
        response.data,
      invalidatesTags: ['Sets', 'Folders', 'StudySummary'],
    }),

    updateSet: builder.mutation<StudySetDetail, UpdateSetPayload>({
      query: ({ id, ...body }) => ({
        url: `/sets/${id}`,
        method: 'PATCH',
        body,
      }),
      transformResponse: (response: ApiSuccessResponse<StudySetDetail>) =>
        response.data,
      invalidatesTags: (_result, _error, { id }) => [
        'Sets',
        { type: 'Sets', id },
        'StudySummary',
        'DueToday',
      ],
    }),

    deleteSet: builder.mutation<{ message: string }, string>({
      query: (id) => ({
        url: `/sets/${id}`,
        method: 'DELETE',
      }),
      transformResponse: (response: ApiSuccessResponse<{ message: string }>) =>
        response.data,
      invalidatesTags: ['Sets', 'Folders', 'StudySummary', 'DueToday'],
    }),
  }),
});

export const {
  useGetCategoriesQuery,
  useGetSetsQuery,
  useGetSetByIdQuery,
  useCreateSetMutation,
  useUpdateSetMutation,
  useDeleteSetMutation,
} = setsApi;
