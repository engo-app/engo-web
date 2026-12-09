import { z } from 'zod';

const envSchema = z.object({
  VITE_API_URL: z.url('VITE_API_URL phải là một URL hợp lệ'),
});

const parsed = envSchema.safeParse(import.meta.env);

if (!parsed.success) {
  const errors = parsed.error.issues
    .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
    .join('; ');
  throw new Error(`❌ Biến môi trường FE (.env) không hợp lệ: ${errors}`);
}

export const env = parsed.data;
