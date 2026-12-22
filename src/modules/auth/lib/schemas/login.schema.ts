import { z } from 'zod'

import { strongPassword } from '@modules/auth/lib/schemas/profile.schema'

import type { MessageKey } from '@i18n/i18n'

type Translate = (key: MessageKey) => string

/** Schema form đăng nhập; nhận `t` để thông báo lỗi theo locale hiện tại. */
export const loginSchema = (t: Translate) =>
  z.object({
    email: z.email(t('auth.validation.emailInvalid')),
    password: z.string().min(1, t('auth.validation.required')),
  })
export type LoginInput = z.infer<ReturnType<typeof loginSchema>>

/** Schema form quên mật khẩu: chỉ email, cùng thông báo lỗi với form đăng nhập. */
export const forgotPasswordSchema = (t: Translate) => loginSchema(t).pick({ email: true })
export type ForgotPasswordInput = z.infer<ReturnType<typeof forgotPasswordSchema>>

/** Đặt mật khẩu từ link email (Lời mời hoặc đặt lại): BR-AUTH-03 và nhập lại khớp; Backend vẫn kiểm cuối. */
export const setPasswordSchema = (t: Translate) =>
  z
    .object({
      token: z.string().min(1, t('auth.validation.required')),
      password: strongPassword(t),
      confirmPassword: z.string().min(1, t('auth.validation.required')),
    })
    .refine((value) => value.password === value.confirmPassword, {
      error: t('auth.validation.passwordMismatch'),
      path: ['confirmPassword'],
    })
export type SetPasswordInput = z.infer<ReturnType<typeof setPasswordSchema>>
