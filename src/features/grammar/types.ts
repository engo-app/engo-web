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

export interface GrammarVisualFormula {
  kind: string;
  pattern: string;
}

export interface GrammarVisualExample {
  en: string;
  vi: string;
}

export interface GrammarVisualMistake {
  wrong: string;
  right: string;
  note: string;
}

export interface GrammarVisualSchema {
  diagramType?: string;
  highlight?: string;
  timelineLabels?: string[];
  formulas?: GrammarVisualFormula[];
  signals?: string[];
  examples?: GrammarVisualExample[];
  commonMistakes?: GrammarVisualMistake[];
}

export interface GrammarLinkedQuiz {
  id: string;
  title: string;
  description: string | null;
  questionCount: number;
  timeLimitSec: number | null;
}

export interface GrammarSiblingLesson {
  id: string;
  slug: string;
  title: string;
  sortOrder: number;
}

export interface GrammarLessonDetailResponse {
  id: string;
  slug: string;
  title: string;
  contentMd: string;
  visualSchemaJson: GrammarVisualSchema | null;
  estimatedMinutes: number;
  sortOrder: number;
  isCompleted: boolean;
  completedAt: string | null;
  topic: {
    id: string;
    slug: string;
    title: string;
    cefrLevel: CefrLevel;
  };
  quizzes: GrammarLinkedQuiz[];
  prevLesson: GrammarSiblingLesson | null;
  nextLesson: GrammarSiblingLesson | null;
}

export interface GrammarLessonCompleteResponse {
  lessonId: string;
  isCompleted: boolean;
  completedAt: string | null;
}

export interface GrammarTimelinePoint {
  id: string;
  positionPercent: number;
  label: string;
  emphasized?: boolean;
  exampleEn: string;
  exampleVi: string;
  explanation: string;
}

export interface GrammarTimelineConfig {
  spanRange?: { fromPercent: number; toPercent: number };
  points: GrammarTimelinePoint[];
}
