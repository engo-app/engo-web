import type { CefrLevel } from '@/features/user/meApi';

export type GrammarLevelFilter = 'ALL' | CefrLevel;

export interface GrammarLessonListItem {
  id: string;
  slug: string;
  title: string;
  estimatedMinutes: number;
  sortOrder: number;
  isCompleted: boolean;
  completedAt: string | null;
}

export interface GrammarTopicItem {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  cefrLevel: CefrLevel;
  sortOrder: number;
  completedCount: number;
  totalCount: number;
  progressPercent: number;
  lessons: GrammarLessonListItem[];
}

export interface GrammarTopicsSummary {
  totalTopics: number;
  totalLessons: number;
  completedLessons: number;
  progressPercent: number;
}

export interface GrammarTopicsResponse {
  topics: GrammarTopicItem[];
  summary: GrammarTopicsSummary;
}
