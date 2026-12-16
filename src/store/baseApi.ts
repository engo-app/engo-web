import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { env } from '@/config/env';

export const TAG_TYPES = ['Health', 'Me'] as const;

export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({
    baseUrl: env.VITE_API_URL,
    credentials: 'include',
  }),
  tagTypes: TAG_TYPES,
  endpoints: () => ({}),
});
