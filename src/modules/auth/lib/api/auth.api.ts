import { toCurrentUser } from '@modules/auth/lib/api/auth.mapper'
import { createContractClient } from '@shared/api/client/contractClient'
import { useHttpClient } from '@shared/api/client/httpClient'
import { isApiError } from '@shared/api/errors/apiError'

import type { ContractBody } from '@shared/api/client/contractClient'
import type { HttpClient } from '@shared/api/client/httpClient'
import type { components } from '@shared/api/generated/api.generated'

/** Quyền (Permission) do API định nghĩa — enum trong OpenAPI. FE không tự đặt chuỗi quyền. */
export type Permission = components['schemas']['Permission']

/** Loại tài khoản (AccountType của API). Quyền không suy từ đây mà từ `permissions`. */
export type AuthRole = components['schemas']['AccountType']

/** Người dùng đang đăng nhập, theo `GET /me` (type đi theo owner là endpoint, ADR 0005). */
export interface CurrentUser {
  id: string
  /** Họ tên; `null` khi người được mời chưa nhập (header hiện email thay thế). */
  name: string | null
  email: string
  /** Vai trò cố định của Tài khoản nội bộ: `ADMIN` hoặc `STAFF` (Quản lý shop). */
  role: AuthRole
  /** Quyền của Vai trò cố định, do API tính. */
  permissions: Permission[]
}

/** Thông tin đăng nhập do form gửi lên: đúng body `POST /auth/login` của contract. */
export type LoginPayload = ContractBody<'/auth/login', 'post'>

/** Đặt mật khẩu từ link email (Lời mời hoặc đặt lại mật khẩu): đúng body `POST /auth/set-password`. */
export type SetPasswordPayload = ContractBody<'/auth/set-password', 'post'>

/** Sửa hồ sơ của chính mình: đúng body `PATCH /me`. */
export type UpdateMePayload = ContractBody<'/me', 'patch'>

/** Đổi mật khẩu của chính mình: đúng body `PUT /me/password`. */
export type ChangePasswordPayload = ContractBody<'/me/password', 'put'>

/**
 * Endpoint auth: chỉ nơi này biết path auth. Method, path, body và response kiểm theo API Contract đang pin qua
 * ContractClient (issue 06), không ép kiểu. Header `X-Client-Surface` do HttpClient gắn cho mọi request.
 */
export function createAuthApi(http: HttpClient) {
  const api = createContractClient(http)
  return {
    login: async (payload: LoginPayload) => {
      const result = await api.post('/auth/login', { body: payload, skipAuth: true })
      // Response login không có Quyền: useAuth nạp user qua `me()` ngay sau khi có access token.
      return { accessToken: result.accessToken }
    },
    /** Lấy access token mới bằng refresh cookie; Session gọi qua runtime (single-flight ở Session). */
    refresh: async () => {
      const result = await api.post('/auth/refresh', { skipAuth: true })
      return { accessToken: result.accessToken }
    },
    /** `noRefresh`: ngay sau đăng nhập, token vừa cấp bị từ chối thì refresh cũng vô ích (không phải Expired session). */
    me: async (opts: { signal?: AbortSignal; noRefresh?: boolean } = {}) => toCurrentUser(await api.get('/me', opts)),
    updateMe: async (payload: UpdateMePayload) => toCurrentUser(await api.patch('/me', { body: payload })),
    /** Backend đăng xuất mọi phiên khác và cấp token mới cho trình duyệt này. */
    changePassword: async (payload: ChangePasswordPayload) => {
      const result = await api.put('/me/password', { body: payload })
      return { accessToken: result.accessToken }
    },
    /**
     * Chống dò email: 4xx (VD email không có) coi như đã gửi, không cho biết email nào có trong hệ thống.
     * Trừ 429: bị giới hạn tần suất thì email chưa được gửi, phải báo để người dùng thử lại sau.
     */
    forgotPassword: async (payload: ContractBody<'/auth/forgot-password', 'post'>) => {
      await api.post('/auth/forgot-password', { body: payload, skipAuth: true }).catch((error: unknown) => {
        const hidesAccount = isApiError(error) && error.status >= 400 && error.status < 500 && error.status !== 429
        if (!hidesAccount) throw error
      })
    },
    /** Backend cấp phiên như đăng nhập (US-1201 AC1, US-1203): trả access token, refresh cookie do Backend đặt. */
    setPassword: async (payload: SetPasswordPayload) => {
      const result = await api.post('/auth/set-password', { body: payload, skipAuth: true })
      return { accessToken: result.accessToken }
    },
    logout: async () => {
      await api.post('/auth/logout', { noRefresh: true })
    },
    logoutAll: async () => {
      await api.post('/auth/logout-all', { noRefresh: true })
    },
  }
}

/**
 * Endpoint auth nối với HTTP client của runtime. Đặt ở đây, không ở `modules/auth`, vì chỉ endpoint và runtime
 * được dùng `client/httpClient` (issue 03). Chỉ useAuth gọi; view không gọi trực tiếp.
 */
export function useAuthApi() {
  return createAuthApi(useHttpClient())
}
