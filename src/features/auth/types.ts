export type UserRole = 'USER' | 'MODERATOR' | 'ADMIN';

export interface AuthUser {
  id: string;
  email: string;
  username: string;
  role: UserRole;
  emailVerifiedAt: string | null;
  displayName: string;
  avatarUrl: string | null;
  onboardingCompleted: boolean;
}

export interface AuthResponse {
  accessToken: string;
  user: AuthUser;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  email: string;
  username: string;
  displayName: string;
  password: string;
}
