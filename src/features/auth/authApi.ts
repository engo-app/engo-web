import { baseApi } from '@/store/baseApi';
import type { ApiSuccessResponse } from '@/types/api';
import { clearCredentials, setCredentials, setInitialized } from './authSlice';
import type { AuthResponse, LoginPayload, RegisterPayload } from './types';

interface LogoutResponse {
  message: string;
}
export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
}

export const authApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    login: builder.mutation<AuthResponse, LoginPayload>({
      query: (body) => ({
        url: '/auth/login',
        method: 'POST',
        body,
      }),
      transformResponse: (response: ApiSuccessResponse<AuthResponse>) =>
        response.data,
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(setCredentials(data));
        } catch {
          // Lỗi (401, 403...) được form bắt và hiển thị qua toast
        }
      },
    }),

    register: builder.mutation<AuthResponse, RegisterPayload>({
      query: (body) => ({
        url: '/auth/register',
        method: 'POST',
        body,
      }),
      transformResponse: (response: ApiSuccessResponse<AuthResponse>) =>
        response.data,
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(setCredentials(data));
        } catch {
          // Lỗi (409, 400...) được form bắt và hiển thị qua toast
        }
      },
    }),

    refresh: builder.mutation<AuthResponse, void>({
      query: () => ({
        url: '/auth/refresh',
        method: 'POST',
      }),
      transformResponse: (response: ApiSuccessResponse<AuthResponse>) =>
        response.data,
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(setCredentials(data));
        } catch {
          dispatch(setInitialized());
        }
      },
    }),

    logout: builder.mutation<LogoutResponse, void>({
      query: () => ({
        url: '/auth/logout',
        method: 'POST',
      }),
      transformResponse: (response: ApiSuccessResponse<LogoutResponse>) =>
        response.data,
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
        } finally {
          dispatch(clearCredentials());
          dispatch(baseApi.util.resetApiState());
        }
      },
    }),
    changePassword: builder.mutation<LogoutResponse, ChangePasswordPayload>({
      query: (body) => ({
        url: '/auth/change-password',
        method: 'POST',
        body,
      }),
      transformResponse: (response: ApiSuccessResponse<LogoutResponse>) =>
        response.data,
    }),
  }),
});

export const {
  useLoginMutation,
  useRegisterMutation,
  useRefreshMutation,
  useLogoutMutation,
  useChangePasswordMutation,
} = authApi;
