import { baseApi } from '@/store/baseApi';

interface HealthData {
  status: string;
  database: string;
  uptimeSeconds: number;
  environment: string;
}

interface ApiSuccessResponse<T> {
  success: true;
  statusCode: number;
  data: T;
  timestamp: string;
}

export const healthApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getHealth: builder.query<HealthData, void>({
      query: () => '/health',
      // Bóc lớp { success, data } từ TransformInterceptor của NestJS
      transformResponse: (response: ApiSuccessResponse<HealthData>) =>
        response.data,
      providesTags: ['Health'],
    }),
  }),
});

export const { useGetHealthQuery } = healthApi;
