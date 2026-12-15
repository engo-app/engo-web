import { baseApi } from '@/store/baseApi';

export type UserRole = 'USER' | 'MODERATOR' | 'ADMIN';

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
  ttsVoice: 'EN_US' | 'EN_GB';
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

interface ApiSuccessResponse<T> {
  success: true;
  statusCode: number;
  data: T;
  timestamp: string;
}

export const meApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getMe: builder.query<MeUser, void>({
      query: () => '/me',
      transformResponse: (response: ApiSuccessResponse<MeUser>) =>
        response.data,
      providesTags: ['Me'],
    }),
    logout: builder.mutation<void, void>({
      query: () => ({
        url: '/auth/logout',
        method: 'POST',
      }),
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
        } finally {
          dispatch(baseApi.util.resetApiState());
        }
      },
    }),
  }),
});

export const { useGetMeQuery, useLogoutMutation } = meApi;
