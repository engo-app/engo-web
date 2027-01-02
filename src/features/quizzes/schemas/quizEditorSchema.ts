import { z } from 'zod';

export type QuizQuestionTypeValue =
  'MULTIPLE_CHOICE' | 'FILL_BLANK' | 'TRUE_FALSE';

export const quizOptionSchema = z.object({
  label: z.string().max(500, 'Đáp án tối đa 500 ký tự'),
});

export const quizQuestionSchema = z
  .object({
    type: z.enum(['MULTIPLE_CHOICE', 'FILL_BLANK', 'TRUE_FALSE']),
    prompt: z
      .string()
      .trim()
      .min(1, 'Vui lòng nhập nội dung câu hỏi')
      .max(2000, 'Nội dung câu hỏi tối đa 2000 ký tự'),
    options: z.array(quizOptionSchema).max(6),
    correctOptionIndex: z.number().int(),
    acceptedAnswerText: z
      .string()
      .max(500, 'Đáp án chấp nhận tối đa 500 ký tự'),
    explanation: z.string().max(2000, 'Giải thích tối đa 2000 ký tự'),
  })
  .superRefine((question, ctx) => {
    if (question.type === 'MULTIPLE_CHOICE') {
      if (question.options.length < 4) {
        ctx.addIssue({
          code: 'custom',
          message: 'Câu trắc nghiệm cần đủ 4 lựa chọn A, B, C, D',
          path: ['options'],
        });
        return;
      }

      question.options.slice(0, 4).forEach((opt, idx) => {
        if (!opt.label.trim()) {
          ctx.addIssue({
            code: 'custom',
            message: `Vui lòng nhập nội dung đáp án ${String.fromCharCode(65 + idx)}`,
            path: ['options', idx, 'label'],
          });
        }
      });

      if (question.correctOptionIndex < 0 || question.correctOptionIndex > 3) {
        ctx.addIssue({
          code: 'custom',
          message: 'Vui lòng chọn 1 đáp án đúng',
          path: ['correctOptionIndex'],
        });
      }
      return;
    }

    if (question.type === 'TRUE_FALSE') {
      if (question.correctOptionIndex < 0 || question.correctOptionIndex > 1) {
        ctx.addIssue({
          code: 'custom',
          message: 'Vui lòng chọn Đúng hoặc Sai',
          path: ['correctOptionIndex'],
        });
      }
      return;
    }

    if (question.type === 'FILL_BLANK') {
      const answers = question.acceptedAnswerText
        .split(';')
        .map((item) => item.trim())
        .filter(Boolean);

      if (answers.length === 0) {
        ctx.addIssue({
          code: 'custom',
          message: 'Vui lòng nhập ít nhất 1 đáp án chấp nhận',
          path: ['acceptedAnswerText'],
        });
      }
    }
  });

export const quizEditorSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, 'Tiêu đề bộ đề tối thiểu 2 ký tự')
    .max(200, 'Tiêu đề bộ đề tối đa 200 ký tự'),
  description: z.string().max(1000, 'Mô tả tối đa 1000 ký tự'),
  visibility: z.enum(['PRIVATE', 'PUBLIC']),
  timeLimitMinutes: z
    .string()
    .trim()
    .refine(
      (val) => {
        if (!val) return true;
        const parsed = Number(val);
        return Number.isInteger(parsed) && parsed >= 1 && parsed <= 180;
      },
      { message: 'Thời gian làm bài phải là số nguyên từ 1 đến 180 phút' },
    ),
  shuffleQuestions: z.boolean(),
  shuffleOptions: z.boolean(),
  showExplanationImmediately: z.boolean(),
  questions: z
    .array(quizQuestionSchema)
    .min(1, 'Bộ đề phải có ít nhất 1 câu hỏi')
    .max(100, 'Mỗi bộ đề tối đa 100 câu hỏi'),
});

export type QuizQuestionFormItem = z.infer<typeof quizQuestionSchema>;
export type QuizEditorFormValues = z.infer<typeof quizEditorSchema>;

export function createEmptyMcqQuestion(): QuizQuestionFormItem {
  return {
    type: 'MULTIPLE_CHOICE',
    prompt: '',
    options: [{ label: '' }, { label: '' }, { label: '' }, { label: '' }],
    correctOptionIndex: -1,
    acceptedAnswerText: '',
    explanation: '',
  };
}

export function createEmptyFillBlankQuestion(): QuizQuestionFormItem {
  return {
    type: 'FILL_BLANK',
    prompt: '',
    options: [],
    correctOptionIndex: -1,
    acceptedAnswerText: '',
    explanation: '',
  };
}

export function createEmptyTrueFalseQuestion(): QuizQuestionFormItem {
  return {
    type: 'TRUE_FALSE',
    prompt: '',
    options: [{ label: 'Đúng' }, { label: 'Sai' }],
    correctOptionIndex: 0,
    acceptedAnswerText: '',
    explanation: '',
  };
}

export const DEFAULT_CREATE_QUIZ_VALUES: QuizEditorFormValues = {
  title: '',
  description: '',
  visibility: 'PRIVATE',
  timeLimitMinutes: '15',
  shuffleQuestions: true,
  shuffleOptions: true,
  showExplanationImmediately: false,
  questions: [createEmptyMcqQuestion()],
};

export const MOCK_EDIT_QUIZ_VALUES: QuizEditorFormValues = {
  title: 'Kiểm tra nhanh Thì hiện tại hoàn thành & Quá khứ đơn',
  description:
    'Bộ câu hỏi ôn tập nhanh cách phân biệt Present Perfect và Past Simple kèm giải thích chi tiết.',
  visibility: 'PUBLIC',
  timeLimitMinutes: '15',
  shuffleQuestions: true,
  shuffleOptions: true,
  showExplanationImmediately: false,
  questions: [
    {
      type: 'MULTIPLE_CHOICE',
      prompt: 'She ___ in Da Nang since 2020.',
      options: [
        { label: 'lives' },
        { label: 'has lived' },
        { label: 'lived' },
        { label: 'is living' },
      ],
      correctOptionIndex: 1,
      acceptedAnswerText: '',
      explanation:
        'Dùng thì hiện tại hoàn thành (has + V3/ed) với dấu hiệu "since 2020" để diễn tả hành động bắt đầu trong quá khứ và còn tiếp tục ở hiện tại.',
    },
    {
      type: 'FILL_BLANK',
      prompt: 'They ___ (finish) the report yesterday.',
      options: [],
      correctOptionIndex: -1,
      acceptedAnswerText: 'finished',
      explanation:
        'Có mốc thời gian quá khứ xác định "yesterday" nên chia thì quá khứ đơn (V2/ed).',
    },
  ],
};
