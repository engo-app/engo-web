import { baseApi } from '@/store/baseApi';
import type { ApiSuccessResponse } from '@/types/api';
import type { FolderItem } from './types';

export interface CreateFolderPayload {
  name: string;
  description?: string;
}

export interface UpdateFolderPayload {
  id: string;
  name?: string;
  description?: string;
}

export const foldersApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getFolders: builder.query<FolderItem[], void>({
      query: () => '/folders',
      transformResponse: (response: ApiSuccessResponse<FolderItem[]>) =>
        response.data,
      providesTags: ['Folders'],
    }),

    createFolder: builder.mutation<FolderItem, CreateFolderPayload>({
      query: (body) => ({
        url: '/folders',
        method: 'POST',
        body,
      }),
      transformResponse: (response: ApiSuccessResponse<FolderItem>) =>
        response.data,
      invalidatesTags: ['Folders'],
    }),

    updateFolder: builder.mutation<FolderItem, UpdateFolderPayload>({
      query: ({ id, ...body }) => ({
        url: `/folders/${id}`,
        method: 'PATCH',
        body,
      }),
      transformResponse: (response: ApiSuccessResponse<FolderItem>) =>
        response.data,
      invalidatesTags: ['Folders', 'Sets'],
    }),

    deleteFolder: builder.mutation<{ message: string }, string>({
      query: (id) => ({
        url: `/folders/${id}`,
        method: 'DELETE',
      }),
      transformResponse: (response: ApiSuccessResponse<{ message: string }>) =>
        response.data,
      invalidatesTags: ['Folders', 'Sets'],
    }),

    addSetToFolder: builder.mutation<
      { message: string },
      { folderId: string; setId: string }
    >({
      query: ({ folderId, setId }) => ({
        url: `/folders/${folderId}/sets/${setId}`,
        method: 'POST',
      }),
      transformResponse: (response: ApiSuccessResponse<{ message: string }>) =>
        response.data,
      invalidatesTags: ['Folders', 'Sets'],
    }),

    removeSetFromFolder: builder.mutation<
      { message: string },
      { folderId: string; setId: string }
    >({
      query: ({ folderId, setId }) => ({
        url: `/folders/${folderId}/sets/${setId}`,
        method: 'DELETE',
      }),
      transformResponse: (response: ApiSuccessResponse<{ message: string }>) =>
        response.data,
      invalidatesTags: ['Folders', 'Sets'],
    }),
  }),
});

export const {
  useGetFoldersQuery,
  useCreateFolderMutation,
  useUpdateFolderMutation,
  useDeleteFolderMutation,
  useAddSetToFolderMutation,
  useRemoveSetFromFolderMutation,
} = foldersApi;
