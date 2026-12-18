import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { RootState } from '@/store';
import type { AuthResponse, AuthUser } from './types';

interface AuthState {
  accessToken: string | null;
  user: AuthUser | null;
  isInitialized: boolean;
}

const initialState: AuthState = {
  accessToken: null,
  user: null,
  isInitialized: false,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials(state, action: PayloadAction<AuthResponse>) {
      state.accessToken = action.payload.accessToken;
      state.user = action.payload.user;
      state.isInitialized = true;
    },
    clearCredentials(state) {
      state.accessToken = null;
      state.user = null;
      state.isInitialized = true;
    },
    setInitialized(state) {
      state.isInitialized = true;
    },
    markOnboardingCompleted(state) {
      if (state.user) {
        state.user.onboardingCompleted = true;
      }
    },
  },
});

export const {
  setCredentials,
  clearCredentials,
  setInitialized,
  markOnboardingCompleted,
} = authSlice.actions;

export const selectAccessToken = (state: RootState) => state.auth.accessToken;
export const selectCurrentUser = (state: RootState) => state.auth.user;
export const selectIsAuthenticated = (state: RootState) =>
  Boolean(state.auth.accessToken && state.auth.user);
export const selectAuthInitialized = (state: RootState) =>
  state.auth.isInitialized;

export default authSlice.reducer;
