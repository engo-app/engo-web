import { z } from 'zod';
import type {
  CreateQuizPayload,
  QuizEditorDetail,
  QuizQuestionInputPayload,
} from '@/features/library/quizzesApi';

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

export function toCreateQuizPayload(
  values: QuizEditorFormValues,
): CreateQuizPayload {
  const trimmedDescription = values.description.trim();
  const parsedMinutes = values.timeLimitMinutes.trim()
    ? Number(values.timeLimitMinutes.trim())
    : undefined;

  const questions: QuizQuestionInputPayload[] = values.questions.map((q) => {
    const trimmedExplanation = q.explanation.trim();

    if (q.type === 'FILL_BLANK') {
      const acceptedAnswers = q.acceptedAnswerText
        .split(';')
        .map((item) => item.trim())
        .filter(Boolean);

      return {
        type: 'FILL_BLANK',
        prompt: q.prompt.trim(),
        ...(trimmedExplanation && { explanation: trimmedExplanation }),
        answerData: { acceptedAnswers },
      };
    }

    if (q.type === 'TRUE_FALSE') {
      return {
        type: 'TRUE_FALSE',
        prompt: q.prompt.trim(),
        ...(trimmedExplanation && { explanation: trimmedExplanation }),
        options: [
          { label: 'Đúng', isCorrect: q.correctOptionIndex === 0 },
          { label: 'Sai', isCorrect: q.correctOptionIndex === 1 },
        ],
      };
    }

    return {
      type: 'MULTIPLE_CHOICE',
      prompt: q.prompt.trim(),
      ...(trimmedExplanation && { explanation: trimmedExplanation }),
      options: q.options.slice(0, 4).map((opt, idx) => ({
        label: opt.label.trim(),
        isCorrect: idx === q.correctOptionIndex,
      })),
    };
  });

  return {
    title: values.title.trim(),
    ...(trimmedDescription && { description: trimmedDescription }),
    visibility: values.visibility,
    ...(parsedMinutes && { timeLimitSec: parsedMinutes * 60 }),
    settingsJson: {
      shuffleQuestions: values.shuffleQuestions,
      shuffleOptions: values.shuffleOptions,
      showExplanationImmediately: values.showExplanationImmediately,
    },
    questions,
  };
}

export function fromQuizDetailToFormValues(
  quiz: QuizEditorDetail,
): QuizEditorFormValues {
  const settings = quiz.settingsJson ?? {};
  const timeLimitMinutes =
    typeof quiz.timeLimitSec === 'number' && quiz.timeLimitSec > 0
      ? String(Math.max(1, Math.round(quiz.timeLimitSec / 60)))
      : '';

  const questions: QuizQuestionFormItem[] =
    quiz.questions.length > 0
      ? quiz.questions.map((q) => {
          if (q.type === 'FILL_BLANK') {
            const accepted = q.answerData?.acceptedAnswers ?? [];
            return {
              type: 'FILL_BLANK',
              prompt: q.prompt,
              options: [],
              correctOptionIndex: -1,
              acceptedAnswerText: accepted.join('; '),
              explanation: q.explanation ?? '',
            };
          }

          if (q.type === 'TRUE_FALSE') {
            const correctIdx = q.options.findIndex((o) => o.isCorrect);
            return {
              type: 'TRUE_FALSE',
              prompt: q.prompt,
              options: [
                { label: q.options[0]?.label ?? 'Đúng' },
                { label: q.options[1]?.label ?? 'Sai' },
              ],
              correctOptionIndex: correctIdx >= 0 ? correctIdx : 0,
              acceptedAnswerText: '',
              explanation: q.explanation ?? '',
            };
          }

          const paddedOptions = [0, 1, 2, 3].map((idx) => ({
            label: q.options[idx]?.label ?? '',
          }));
          const correctIdx = q.options.findIndex((o) => o.isCorrect);

          return {
            type: 'MULTIPLE_CHOICE',
            prompt: q.prompt,
            options: paddedOptions,
            correctOptionIndex: correctIdx >= 0 ? correctIdx : -1,
            acceptedAnswerText: '',
            explanation: q.explanation ?? '',
          };
        })
      : [createEmptyMcqQuestion()];

  return {
    title: quiz.title,
    description: quiz.description ?? '',
    visibility: quiz.visibility,
    timeLimitMinutes,
    shuffleQuestions: settings.shuffleQuestions ?? true,
    shuffleOptions: settings.shuffleOptions ?? true,
    showExplanationImmediately: settings.showExplanationImmediately ?? false,
    questions,
  };
}
