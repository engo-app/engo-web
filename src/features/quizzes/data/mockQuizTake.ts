import type { QuizTakeDetail } from '../types';

export function buildMockQuizTake(quizId: string): QuizTakeDetail {
  return {
    id: quizId,
    title: 'Kiểm tra nhanh 12 thì tiếng Anh',
    description:
      'Bộ đề trắc nghiệm tổng hợp các thì cốt lõi, dấu hiệu nhận biết và cách chia động từ.',
    timeLimitSec: 900, // 15 phút
    questionCount: 6,
    questions: [
      {
        id: 'mock-q-1',
        position: 0,
        type: 'MULTIPLE_CHOICE',
        prompt:
          'By the time the CEO arrived at the conference hall, the marketing team ___ all the presentation slides.',
        options: [
          { id: 'mock-q1-a', position: 0, label: 'prepared' },
          { id: 'mock-q1-b', position: 1, label: 'has prepared' },
          { id: 'mock-q1-c', position: 2, label: 'had prepared' },
          { id: 'mock-q1-d', position: 3, label: 'was preparing' },
        ],
      },
      {
        id: 'mock-q-2',
        position: 1,
        type: 'MULTIPLE_CHOICE',
        prompt: 'She ___ in Da Nang since 2021.',
        options: [
          { id: 'mock-q2-a', position: 0, label: 'lived' },
          { id: 'mock-q2-b', position: 1, label: 'has lived' },
          { id: 'mock-q2-c', position: 2, label: 'have lived' },
          { id: 'mock-q2-d', position: 3, label: 'is living' },
        ],
      },
      {
        id: 'mock-q-3',
        position: 2,
        type: 'TRUE_FALSE',
        prompt:
          '"Since" dùng cho mốc thời gian cụ thể, còn "For" dùng cho khoảng thời gian.',
        options: [
          { id: 'mock-q3-true', position: 0, label: 'Đúng' },
          { id: 'mock-q3-false', position: 1, label: 'Sai' },
        ],
      },
      {
        id: 'mock-q-4',
        position: 3,
        type: 'FILL_BLANK',
        prompt: 'She has lived in Ho Chi Minh City ___ 2019.',
        options: [],
      },
      {
        id: 'mock-q-5',
        position: 4,
        type: 'TRUE_FALSE',
        prompt:
          'Trong câu điều kiện loại 1, ta luôn dùng "will" bên trong mệnh đề chứa "If".',
        options: [
          { id: 'mock-q5-true', position: 0, label: 'Đúng' },
          { id: 'mock-q5-false', position: 1, label: 'Sai' },
        ],
      },
      {
        id: 'mock-q-6',
        position: 5,
        type: 'FILL_BLANK',
        prompt: 'We have worked on this English app ___ six months.',
        options: [],
      },
    ],
  };
}
