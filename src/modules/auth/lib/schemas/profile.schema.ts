import { z } from 'zod'

import type { MessageKey } from '@i18n/i18n'

type Translate = (key: MessageKey) => string

/** Sửa hồ sơ của chính mình: chỉ họ tên; email và Vai trò chỉ đọc (US-1204 AC1). */
export const profileSchema = (t: Translate) =>
  z.object({
    fullName: z.string().trim().min(1, t('auth.validation.required')),
  })
export type ProfileInput = z.infer<ReturnType<typeof profileSchema>>

/** Chính sách mật khẩu BR-AUTH-03, cùng quy tắc với Backend (Backend vẫn kiểm cuối). */
export const strongPassword = (t: Translate) =>
  z
    .string()
    .min(15, t('auth.validation.passwordMinLength'))
    .regex(/[a-z]/, t('auth.validation.passwordLowercase'))
    .regex(/[A-Z]/, t('auth.validation.passwordUppercase'))
    .regex(/\d/, t('auth.validation.passwordDigit'))
    .regex(/[^A-Za-z0-9]/, t('auth.validation.passwordSpecial'))

export const changePasswordSchema = (t: Translate) =>
  z
    .object({
      currentPassword: z.string().min(1, t('auth.validation.required')),
      newPassword: strongPassword(t),
      confirmPassword: z.string().min(1, t('auth.validation.required')),
    })
    .refine((value) => value.newPassword === value.confirmPassword, {
      error: t('auth.validation.passwordMismatch'),
      path: ['confirmPassword'],
    })
export type ChangePasswordInput = z.infer<ReturnType<typeof changePasswordSchema>>
