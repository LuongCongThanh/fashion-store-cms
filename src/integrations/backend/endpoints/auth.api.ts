import { createContractClient } from '@integrations/backend/client/contractClient'
import { useHttpClient } from '@integrations/backend/client/httpClient'
import { toCurrentUser } from '@integrations/backend/mappers/auth.mapper'

import type { ContractBody } from '@integrations/backend/client/contractClient'
import type { HttpClient } from '@integrations/backend/client/httpClient'
import type { Permission } from '@integrations/backend/permission'

/** Loại tài khoản (AccountType của API). Quyền không suy từ đây mà từ `permissions`. */
export type AuthRole = 'CUSTOMER' | 'STAFF' | 'ADMIN'

/** Người dùng đang đăng nhập, theo `GET /auth/me` (type đi theo owner là endpoint, ADR 0003). */
export interface CurrentUser {
  id: string
  name: string
  email: string
  role: AuthRole
  /** Tên các Vai trò được gán (vd. `Staff`), chỉ để hiển thị. */
  roles: string[]
  /** Hợp các Quyền của mọi Vai trò được gán, do API tính. */
  permissions: Permission[]
}

/** Thông tin đăng nhập do form gửi lên: đúng body `POST /auth/login` của contract. */
export type LoginPayload = ContractBody<'/auth/login', 'post'>

/** Dữ liệu đặt lại mật khẩu (token lấy từ link email): đúng body `POST /auth/reset-password`. */
export type ResetPasswordPayload = ContractBody<'/auth/reset-password', 'post'>

/**
 * Endpoint auth: chỉ nơi này biết path auth. Method, path, body và response kiểm theo API Contract đang pin qua
 * ContractClient (issue 06), không ép kiểu. Chính sách CMS (chặn tài khoản CUSTOMER) ở `modules/auth`.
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
    me: async (signal?: AbortSignal) => toCurrentUser(await api.get('/auth/me', { signal })),
    forgotPassword: async (payload: ContractBody<'/auth/forgot-password', 'post'>) => {
      await api.post('/auth/forgot-password', { body: payload, skipAuth: true })
    },
    resetPassword: async (payload: ResetPasswordPayload) => {
      await api.post('/auth/reset-password', { body: payload, skipAuth: true })
    },
    logout: async () => {
      await api.post('/auth/logout', { noRefresh: true })
    },
  }
}

export type AuthApi = ReturnType<typeof createAuthApi>

/**
 * Endpoint auth nối với HTTP client của runtime. Đặt ở đây, không ở `modules/auth`, vì chỉ endpoint và runtime
 * được dùng `client/httpClient` (issue 03). Chỉ useAuth gọi; view không gọi trực tiếp.
 */
export function useAuthApi() {
  return createAuthApi(useHttpClient())
}
