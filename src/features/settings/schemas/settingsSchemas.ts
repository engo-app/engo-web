import { z } from 'zod';

export const profileSettingsSchema = z.object({
  displayName: z
    .string()
    .trim()
    .min(2, 'Tên hiển thị phải có ít nhất 2 ký tự')
    .max(50, 'Tên hiển thị tối đa 50 ký tự'),
  username: z
    .string()
    .trim()
    .min(3, 'Username phải có ít nhất 3 ký tự')
    .max(30, 'Username tối đa 30 ký tự')
    .regex(
      /^[a-zA-Z0-9_]+$/,
      'Username chỉ gồm chữ cái, số và dấu gạch dưới (_)',
    ),
  bio: z.string().trim().max(200, 'Giới thiệu ngắn tối đa 200 ký tự'),
});

export type ProfileSettingsValues = z.infer<typeof profileSettingsSchema>;

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Vui lòng nhập mật khẩu hiện tại'),
    newPassword: z
      .string()
      .min(8, 'Mật khẩu mới phải có ít nhất 8 ký tự')
      .max(64, 'Mật khẩu mới tối đa 64 ký tự'),
    confirmPassword: z.string().min(1, 'Vui lòng xác nhận mật khẩu mới'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Mật khẩu xác nhận không khớp',
    path: ['confirmPassword'],
  })
  .refine((data) => data.newPassword !== data.currentPassword, {
    message: 'Mật khẩu mới phải khác mật khẩu hiện tại',
    path: ['newPassword'],
  });

export type ChangePasswordValues = z.infer<typeof changePasswordSchema>;
