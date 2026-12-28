import { z } from 'zod';

export const cardFormItemSchema = z.object({
  cardId: z.string().optional(),
  term: z
    .string()
    .trim()
    .min(1, 'Vui lòng nhập thuật ngữ')
    .max(255, 'Thuật ngữ tối đa 255 ký tự'),
  definition: z
    .string()
    .trim()
    .min(1, 'Vui lòng nhập định nghĩa')
    .max(1000, 'Định nghĩa tối đa 1000 ký tự'),
  ipa: z.string().trim().max(120, 'Phiên âm tối đa 120 ký tự').optional(),
  partOfSpeech: z.string().trim().max(40).optional(),
  exampleSentence: z
    .string()
    .trim()
    .max(1000, 'Câu ví dụ tối đa 1000 ký tự')
    .optional(),
});

export const setEditorSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, 'Tiêu đề bộ thẻ tối thiểu 2 ký tự')
    .max(200, 'Tiêu đề bộ thẻ tối đa 200 ký tự'),
  description: z
    .string()
    .trim()
    .max(1000, 'Mô tả tối đa 1000 ký tự')
    .optional(),
  categoryId: z.string().optional(),
  folderId: z.string().optional(),
  cefrLevel: z.enum(['', 'A1', 'A2', 'B1', 'B2', 'C1']).optional(),
  visibility: z.enum(['PRIVATE', 'PUBLIC']),
  cards: z
    .array(cardFormItemSchema)
    .min(2, 'Bộ thẻ cần có ít nhất 2 thẻ từ vựng')
    .max(200, 'Mỗi bộ thẻ tối đa 200 thẻ'),
});

export type SetEditorFormValues = z.infer<typeof setEditorSchema>;
export type CardFormItem = z.infer<typeof cardFormItemSchema>;
