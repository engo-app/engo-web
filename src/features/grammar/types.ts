import type { CefrLevel } from '@/features/user/meApi';

export type GrammarProgressStatus = 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED';

export type GrammarLevelFilter = 'ALL' | CefrLevel;

export interface GrammarTopicSummary {
  id: string;
  slug: string;
  title: string;
  categoryKey: string;
  categoryTitle: string;
  cefrLevel: CefrLevel;
  visualTypeLabel: string;
  exerciseCount: number;
  status: GrammarProgressStatus;
  progressPercent: number;
  sortOrder: number;
}

export interface GrammarCategoryGroup {
  categoryKey: string;
  categoryTitle: string;
  topics: GrammarTopicSummary[];
}
