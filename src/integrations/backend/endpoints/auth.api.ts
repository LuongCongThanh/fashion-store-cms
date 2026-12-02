import { useHttpClient } from '@integrations/backend/client/httpClient'
import { toCurrentUser } from '@integrations/backend/mappers/auth.mapper'

import type { HttpClient } from '@integrations/backend/client/httpClient'
import type { components } from '@integrations/backend/generated/api.generated'
import type { MeResponseDto } from '@integrations/backend/mappers/auth.mapper'
import type { Permission } from '@integrations/backend/permission'

type LoginDto = components['schemas']['LoginDto']
type LoginResponseDto = components['schemas']['LoginResponseDto']
type ForgotPasswordDto = components['schemas']['ForgotPasswordDto']
type ResetPasswordDto = components['schemas']['ResetPasswordDto']
type RefreshResponseDto = components['schemas']['RefreshResponseDto']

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

/** Thông tin đăng nhập do form gửi lên. */
export interface LoginPayload {
  email: string
  password: string
}

/** Dữ liệu đặt lại mật khẩu: token lấy từ link email. */
export interface ResetPasswordPayload {
  token: string
  password: string
  confirmPassword: string
}

/**
 * Endpoint auth: chỉ nơi này biết path và DTO OpenAPI của auth. Chính sách CMS (chặn tài khoản CUSTOMER) ở `modules/auth`.
 * HttpClient chưa bật kiểu theo `paths` (HasPaths = false) nên response được gán kiểu DTO tại đây — một lần mỗi endpoint.
 */
export function createAuthApi(http: HttpClient) {
  return {
    login: async (payload: LoginPayload) => {
      const body: LoginDto = payload
      const result = (await http.post('/auth/login', body, { skipAuth: true })) as LoginResponseDto
      // Response login không có Quyền: useAuth nạp user qua `me()` ngay sau khi có access token.
      return { accessToken: result.accessToken }
    },
    /** Lấy access token mới bằng refresh cookie; Session gọi qua runtime (single-flight ở Session). */
    refresh: async () => {
      const result = (await http.post('/auth/refresh', undefined, { skipAuth: true })) as RefreshResponseDto
      return { accessToken: result.accessToken }
    },
    me: async (signal?: AbortSignal) => {
      const dto = (await http.get('/auth/me', { signal })) as MeResponseDto
      return toCurrentUser(dto)
    },
    forgotPassword: async (payload: ForgotPasswordDto) => {
      await http.post('/auth/forgot-password', payload, { skipAuth: true })
    },
    resetPassword: async (payload: ResetPasswordPayload) => {
      const body: ResetPasswordDto = payload
      await http.post('/auth/reset-password', body, { skipAuth: true })
    },
    logout: async () => {
      await http.post('/auth/logout', undefined, { noRefresh: true })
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
