import type { UserRole } from '@/features/auth/types';
import { baseApi } from '@/store/baseApi';
import type { ApiSuccessResponse } from '@/types/api';
import { markOnboardingCompleted } from '../auth/authSlice';

export type CefrLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1';

export interface UserProfile {
  displayName: string | null;
  avatarUrl: string | null;
  bio: string | null;
  cefrLevel: string | null;
  learningGoals: string | null;
  dailyMinutesGoal: number;
  timezone: string;
  uiTheme: 'LIGHT' | 'DARK' | 'SYSTEM';
  uiLang: 'VI' | 'EN';
  ttsVoice: 'US' | 'UK';
  onboardingCompletedAt: string | null;
}

export interface MeUser {
  id: string;
  email: string;
  username: string;
  role: UserRole;
  emailVerifiedAt: string | null;
  profile: UserProfile | null;
}

export interface UpdateMePayload {
  displayName?: string;
  avatarUrl?: string;
  bio?: string;
  cefrLevel?: CefrLevel;
  learningGoals?: string;
  dailyMinutesGoal?: number;
  timezone?: string;
  uiTheme?: 'LIGHT' | 'DARK' | 'SYSTEM';
  uiLang?: 'VI' | 'EN';
  ttsVoice?: 'US' | 'UK';
  onboardingCompleted?: boolean;
}

export const meApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getMe: builder.query<MeUser, void>({
      query: () => '/me',
      transformResponse: (response: ApiSuccessResponse<MeUser>) =>
        response.data,
      providesTags: ['Me'],
    }),

    updateMe: builder.mutation<MeUser, UpdateMePayload>({
      query: (body) => ({
        url: '/me',
        method: 'PATCH',
        body,
      }),
      transformResponse: (response: ApiSuccessResponse<MeUser>) =>
        response.data,
      invalidatesTags: ['Me'],
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          // Ghi thẳng kết quả mới vào cache getMe để RouteGuards & /home thấy ngay lập tức
          dispatch(meApi.util.upsertQueryData('getMe', undefined, data));
          if (data.profile?.onboardingCompletedAt) {
            dispatch(markOnboardingCompleted());
          }
        } catch {
          // Lỗi sẽ được component bắt và hiện toast
        }
      },
    }),
    uploadAvatar: builder.mutation<MeUser, File>({
      query: (file) => {
        const formData = new FormData();
        formData.append('file', file);
        return {
          url: '/me/avatar',
          method: 'POST',
          body: formData,
        };
      },
      transformResponse: (response: ApiSuccessResponse<MeUser>) =>
        response.data,
      invalidatesTags: ['Me'],
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(meApi.util.upsertQueryData('getMe', undefined, data));
        } catch {
          // Lỗi sẽ được component bắt và hiện toast
        }
      },
    }),
  }),
});

export const { useGetMeQuery, useUpdateMeMutation, useUploadAvatarMutation } =
  meApi;
