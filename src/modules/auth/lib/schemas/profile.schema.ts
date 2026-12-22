import { z } from 'zod'

import type { MessageKey } from '@i18n/i18n'

type Translate = (key: MessageKey) => string

/** Sửa hồ sơ của chính mình: chỉ họ tên; email và Vai trò chỉ đọc (US-1204 AC1). */
export const profileSchema = (t: Translate) =>
  z.object({
    fullName: z.string().trim().min(1, t('auth.validation.required')),
  })
export type ProfileInput = z.infer<ReturnType<typeof profileSchema>>

/**
 * Các điều kiện của chính sách mật khẩu BR-AUTH-03, cùng quy tắc với Backend (Backend vẫn kiểm cuối).
 * Một nguồn cho cả schema lẫn danh sách điều kiện hiện khi gõ (`PasswordRequirements`).
 */
export const PASSWORD_RULES = [
  { id: 'minLength', test: (value: string) => value.length >= 15, message: 'auth.validation.passwordMinLength' },
  { id: 'lowercase', test: (value: string) => /[a-z]/.test(value), message: 'auth.validation.passwordLowercase' },
  { id: 'uppercase', test: (value: string) => /[A-Z]/.test(value), message: 'auth.validation.passwordUppercase' },
  { id: 'digit', test: (value: string) => /\d/.test(value), message: 'auth.validation.passwordDigit' },
  { id: 'special', test: (value: string) => /[^A-Za-z0-9]/.test(value), message: 'auth.validation.passwordSpecial' },
] as const satisfies readonly { id: string; test: (value: string) => boolean; message: MessageKey }[]

/** Chính sách mật khẩu BR-AUTH-03: mỗi điều kiện chưa đạt là một lỗi riêng. */
export const strongPassword = (t: Translate) =>
  z.string().superRefine((value, ctx) => {
    for (const rule of PASSWORD_RULES) {
      if (!rule.test(value)) ctx.addIssue({ code: 'custom', message: t(rule.message) })
    }
  })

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
