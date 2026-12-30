import {
  createApi,
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from '@reduxjs/toolkit/query/react';
import { env } from '@/config/env';
import { clearCredentials, setCredentials } from '@/features/auth/authSlice';
import type { AuthResponse } from '@/features/auth/types';
import type { ApiSuccessResponse } from '@/types/api';
import type { RootState } from './index';

export const TAG_TYPES = [
  'Health',
  'Me',
  'Categories',
  'Folders',
  'Sets',
  'Quizzes',
  'DueToday',
  'StudySummary',
  'Grammar',
] as const;

const AUTH_ENDPOINTS_SKIP_REFRESH = [
  '/auth/login',
  '/auth/register',
  '/auth/refresh',
  '/auth/logout',
  '/auth/forgot-password',
  '/auth/reset-password',
  '/auth/verify-email',
] as const;

function getRequestUrl(args: string | FetchArgs): string {
  return typeof args === 'string' ? args : args.url;
}

function shouldSkipRefresh(args: string | FetchArgs): boolean {
  const url = getRequestUrl(args);
  return AUTH_ENDPOINTS_SKIP_REFRESH.some((path) => url.startsWith(path));
}

function isAuthSuccessResponse(
  data: unknown,
): data is ApiSuccessResponse<AuthResponse> {
  if (typeof data !== 'object' || data === null) return false;
  const record = data as Record<string, unknown>;
  if (
    record.success !== true ||
    typeof record.data !== 'object' ||
    record.data === null
  ) {
    return false;
  }
  const payload = record.data as Record<string, unknown>;
  return (
    typeof payload.accessToken === 'string' &&
    typeof payload.user === 'object' &&
    payload.user !== null
  );
}

const rawBaseQuery = fetchBaseQuery({
  baseUrl: env.VITE_API_URL,
  credentials: 'include',
  prepareHeaders: (headers, { getState }) => {
    const token = (getState() as RootState).auth.accessToken;
    if (token) {
      headers.set('authorization', `Bearer ${token}`);
    }
    return headers;
  },
});

// Single-flight lock: nhiều request 401 cùng lúc dùng chung 1 lần gọi /auth/refresh
let refreshPromise: Promise<boolean> | null = null;

const baseQueryWithReauth: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  let result = await rawBaseQuery(args, api, extraOptions);

  if (result.error && result.error.status === 401 && !shouldSkipRefresh(args)) {
    if (!refreshPromise) {
      refreshPromise = (async () => {
        try {
          const refreshResult = await rawBaseQuery(
            { url: '/auth/refresh', method: 'POST' },
            api,
            extraOptions,
          );

          if (refreshResult.data && isAuthSuccessResponse(refreshResult.data)) {
            api.dispatch(setCredentials(refreshResult.data.data));
            return true;
          }

          api.dispatch(clearCredentials());
          return false;
        } finally {
          refreshPromise = null;
        }
      })();
    }

    const refreshed = await refreshPromise;

    if (refreshed) {
      result = await rawBaseQuery(args, api, extraOptions);
    } else if (
      typeof window !== 'undefined' &&
      window.location.pathname !== '/login' &&
      window.location.pathname !== '/register'
    ) {
      window.location.assign('/login');
    }
  }

  return result;
};

export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithReauth,
  tagTypes: TAG_TYPES,
  endpoints: () => ({}),
});
