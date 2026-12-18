import type { CefrLevel } from '@/features/user/meApi';

export interface CefrOption {
  value: CefrLevel;
  label: string;
  description: string;
}

export interface GoalOption {
  id: string;
  label: string;
  description: string;
  icon: 'chat' | 'work' | 'toeic' | 'ielts';
}

export const CEFR_OPTIONS: readonly CefrOption[] = [
  {
    value: 'A1',
    label: 'A1 — Mới bắt đầu',
    description: 'Mới làm quen hoặc cần củng cố lại từ vựng, ngữ pháp căn bản',
  },
  {
    value: 'A2',
    label: 'A2 — Sơ cấp',
    description: 'Đọc hiểu câu ngắn, giao tiếp được các tình huống quen thuộc',
  },
  {
    value: 'B1',
    label: 'B1 — Trung cấp',
    description:
      'Giao tiếp khá ổn, đọc hiểu tốt tài liệu và hội thoại hằng ngày',
  },
  {
    value: 'B2',
    label: 'B2 — Trung cao cấp',
    description: 'Tự tin trao đổi công việc, đọc báo và thuyết trình mạch lạc',
  },
  {
    value: 'C1',
    label: 'C1 — Nâng cao',
    description: 'Sử dụng tiếng Anh thành thạo trong học thuật và chuyên ngành',
  },
];

export const GOAL_OPTIONS: readonly GoalOption[] = [
  {
    id: 'Giao tiếp hằng ngày',
    label: 'Giao tiếp hằng ngày',
    description: 'Phản xạ tự nhiên trong hội thoại đời sống',
    icon: 'chat',
  },
  {
    id: 'Tiếng Anh công sở',
    label: 'Tiếng Anh công sở',
    description: 'Email, họp hành và thuyết trình chuyên nghiệp',
    icon: 'work',
  },
  {
    id: 'Ôn thi TOEIC',
    label: 'Ôn thi TOEIC',
    description: 'Tăng điểm Listening & Reading theo lộ trình',
    icon: 'toeic',
  },
  {
    id: 'Ôn thi IELTS & Học thuật',
    label: 'Ôn thi IELTS & Học thuật',
    description: 'Từ vựng học thuật và cấu trúc viết nâng cao',
    icon: 'ielts',
  },
];

export const DAILY_MINUTES_OPTIONS = [10, 15, 30, 45] as const;
