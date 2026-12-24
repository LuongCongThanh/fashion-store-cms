import { useMutation, useQueryClient } from '@tanstack/vue-query'

import { useAuthApi } from '@modules/auth/lib/api/auth.api'
import { ErrorCode } from '@shared/api/errors/errorCode'

import type {
  ChangePasswordPayload,
  LoginPayload,
  SetPasswordPayload,
  UpdateMePayload,
} from '@modules/auth/lib/api/auth.api'

/**
 * Mutation của module auth. Mỗi mutation khai báo thao tác (`errorContext`) và lỗi nào hiện riêng (`errors`,
 * ADR 0006); lỗi không khai báo thì toast. Tầng này chỉ gọi xuống `lib/api`: việc cần phiên (đăng nhập, cập nhật
 * Tài khoản trong store) do `useAuth` truyền vào, nên `lib/queries` không phụ thuộc ngược lên `lib/composables`.
 */

/**
 * Nạp Tài khoản của phiên đang có (guard, F5); `useAuth` gọi. Lỗi (Expired session, 403, mạng) toast một lần.
 * Không dùng `useMutation`: `useAuth` chạy cả trong navigation guard (ngoài `setup()`), nơi observer của
 * `useMutation` không bao giờ được huỷ. Dựng mutation thẳng trên mutation cache vẫn qua `MutationCache.onError`
 * (ErrorPolicy, ADR 0006) mà không giữ observer nào.
 */
export function useLoadSessionAccount() {
  const queryClient = useQueryClient()
  const api = useAuthApi()
  return () =>
    queryClient
      .getMutationCache()
      .build(queryClient, {
        meta: { errorContext: 'errorContext.auth.loadAccount' },
        mutationFn: () => api.me(),
      })
      .execute(undefined)
}

/**
 * Đăng xuất do người dùng bấm; `useAuth` truyền `signOut` (thu hồi phiên, xoá state cục bộ) vào. Lỗi toast một lần.
 * Dựng thẳng trên mutation cache vì cùng lý do với `useLoadSessionAccount`. `networkMode: 'always'`: mặc định Vue
 * Query tạm dừng mutation khi mất mạng, còn đăng xuất phải xoá state cục bộ ngay.
 */
export function useSignOut() {
  const queryClient = useQueryClient()
  return (signOut: () => Promise<void>) =>
    queryClient
      .getMutationCache()
      .build(queryClient, {
        meta: { errorContext: 'errorContext.auth.logout' },
        networkMode: 'always',
        mutationFn: signOut,
      })
      .execute(undefined)
}

/**
 * 401 ở `POST /auth/login` gồm cả sai mật khẩu và Tài khoản Khách hàng sai bề mặt (BR-AUTH-08): một thông báo chung.
 * `signIn` là `useAuth().login` (mở phiên, nạp Tài khoản, hoàn tác khi lỗi).
 */
export function useLoginMutation(signIn: (payload: LoginPayload) => Promise<void>) {
  return useMutation({
    meta: {
      errorContext: 'errorContext.auth.login',
      errors: {
        [ErrorCode.ACCOUNT_UNAVAILABLE]: { form: 'auth.login.accountUnavailable' },
        401: { form: 'auth.login.invalidCredentials' },
      },
    },
    mutationFn: signIn,
  })
}

/** Gửi email đặt lại mật khẩu. Không cho biết email có tồn tại hay không (endpoint lo). */
export function useForgotPasswordMutation() {
  const api = useAuthApi()
  return useMutation({
    meta: { errorContext: 'errorContext.auth.forgotPassword' },
    mutationFn: (email: string) => api.forgotPassword({ email }),
  })
}

/**
 * Backend trả 400 cho mọi link không dùng được (sai, hết hạn, đã dùng, đã bị thay): màn hình báo link không còn
 * hiệu lực. `set` là `useAuth().setPassword` (gọi endpoint, mở phiên Backend cấp, nạp Tài khoản).
 */
export function useSetPasswordMutation(set: (payload: SetPasswordPayload) => Promise<void>) {
  return useMutation({
    meta: { errorContext: 'errorContext.auth.setPassword', errors: { 400: { state: 'linkRejected' } } },
    mutationFn: set,
  })
}

/** `save` là `useAuth().updateProfile` (gọi endpoint rồi cập nhật Tài khoản trong store). */
export function useUpdateProfileMutation(save: (payload: UpdateMePayload) => Promise<void>) {
  return useMutation({
    meta: { errorContext: 'errorContext.auth.updateProfile' },
    mutationFn: save,
  })
}

/** `change` là `useAuth().changePassword` (gọi endpoint rồi nhận token mới cho phiên này). */
export function useChangePasswordMutation(change: (payload: ChangePasswordPayload) => Promise<void>) {
  return useMutation({
    meta: {
      errorContext: 'errorContext.auth.changePassword',
      errors: {
        current_password_incorrect: { field: 'currentPassword', message: 'auth.profile.currentPasswordIncorrect' },
      },
    },
    mutationFn: change,
  })
}
