import type { CardProgressStatus } from '@/features/study/studyApi';
import type { CefrLevel } from '@/features/user/meApi';

export type Visibility = 'PRIVATE' | 'PUBLIC';

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface CategoryItem {
  id: string;
  slug: string;
  name: string;
  iconName: string | null;
  sortOrder: number;
}

export interface FolderItem {
  id: string;
  ownerId: string;
  name: string;
  description: string | null;
  setCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface StudySetSummary {
  id: string;
  title: string;
  description: string | null;
  termLang: string;
  defLang: string;
  cefrLevel: CefrLevel | null;
  visibility: Visibility;
  isOfficial: boolean;
  cardCount: number;
  masteredCount?: number;
  learningCount?: number;
  progressPercent?: number;
  studyCount: number;
  avgRating: string | number;
  createdAt: string;
  updatedAt: string;
  category: Omit<CategoryItem, 'sortOrder'> | null;
  folders: Array<{ id: string; name: string }>;
}

export interface CardItem {
  id: string;
  setId: string;
  position: number;
  term: string;
  definition: string;
  ipa: string | null;
  partOfSpeech: string | null;
  exampleSentence: string | null;
  imageUrl: string | null;
  note: string | null;
  isStarred?: boolean;
  progressStatus?: CardProgressStatus;
}

export interface StudySetDetail extends StudySetSummary {
  ownerId: string;
  isOwner: boolean;
  owner: {
    id: string;
    username: string;
    profile: {
      displayName: string;
      avatarUrl: string | null;
    } | null;
  };
  cards: CardItem[];
}

export interface QuizSummary {
  id: string;
  title: string;
  description: string | null;
  visibility: Visibility;
  timeLimitSec: number | null;
  questionCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  meta: PaginationMeta;
}
