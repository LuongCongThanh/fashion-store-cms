import { useMutation } from '@tanstack/vue-query'

import { ACCOUNT_UNAVAILABLE, useAuth } from '@modules/auth/lib/composables/useAuth'

/**
 * Mutation cho các màn hình auth. Mỗi mutation khai báo thao tác (`errorContext`) và lỗi nào hiện riêng
 * (`errors`, ADR 0006); lỗi không khai báo đi theo mặc định (toast). View chỉ gọi `mutate` và hiển thị.
 */

/** 401 ở `POST /auth/login` gồm cả sai mật khẩu và Tài khoản Khách hàng sai bề mặt (BR-AUTH-08): một thông báo chung. */
export function useLoginMutation() {
  const auth = useAuth()
  return useMutation({
    meta: {
      errorContext: 'errorContext.auth.login',
      errors: {
        [ACCOUNT_UNAVAILABLE]: { form: 'auth.login.accountUnavailable' },
        401: { form: 'auth.login.invalidCredentials' },
      },
    },
    mutationFn: auth.login,
  })
}

export function useForgotPasswordMutation() {
  const auth = useAuth()
  return useMutation({
    meta: { errorContext: 'errorContext.auth.forgotPassword' },
    mutationFn: auth.requestPasswordReset,
  })
}

/** Backend trả 400 cho token sai, hết hạn hoặc đã dùng: màn hình báo link không còn dùng được. */
export function useSetPasswordMutation() {
  const auth = useAuth()
  return useMutation({
    meta: { errorContext: 'errorContext.auth.setPassword', errors: { 400: { state: 'linkRejected' } } },
    mutationFn: auth.setPassword,
  })
}

export function useUpdateProfileMutation() {
  const auth = useAuth()
  return useMutation({
    meta: { errorContext: 'errorContext.auth.updateProfile' },
    mutationFn: auth.updateProfile,
  })
}

export function useChangePasswordMutation() {
  const auth = useAuth()
  return useMutation({
    meta: {
      errorContext: 'errorContext.auth.changePassword',
      errors: {
        current_password_incorrect: { field: 'currentPassword', message: 'auth.profile.currentPasswordIncorrect' },
      },
    },
    mutationFn: auth.changePassword,
  })
}
