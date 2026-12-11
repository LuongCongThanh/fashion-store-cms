import { computed, readonly } from 'vue'

import { useAuthApi } from '@modules/auth/lib/api/auth.api'
import { useLoadSessionAccountMutation } from '@modules/auth/lib/queries/useAuthMutations'
import { useAuthStore } from '@modules/auth/lib/stores/auth.store'
import { ApiError, isApiError } from '@shared/api/errors/apiError'
import { ErrorCode } from '@shared/api/errors/errorCode'
import { useSession } from '@shared/api/session/session'

import type { ChangePasswordPayload, LoginPayload, UpdateMePayload } from '@modules/auth/lib/api/auth.api'
import type { RequiredPermission } from '@modules/auth/lib/types/permission.types'

const isRejected = (error: unknown): error is ApiError =>
  isApiError(error) && (error.status === 401 || error.status === 403)

/**
 * Service phiên đăng nhập, interface công khai chính của module auth (public entry, ADR 0003). Bọc Session (§M.2).
 * Chỉ làm nghiệp vụ (gọi endpoint, giữ state, hoàn tác); hiển thị lỗi do mutation của view khai báo (ADR 0006).
 */
export function useAuth() {
  const session = useSession()
  const store = useAuthStore()
  const api = useAuthApi()
  // Nạp Tài khoản của phiên đang có (guard, F5). Backend từ chối Tài khoản Khách hàng ngay ở `POST /auth/login`
  // (`X-Client-Surface: backoffice`, BR-AUTH-08), nên CMS không tự chặn theo loại tài khoản.
  const loadSessionAccount = useLoadSessionAccountMutation()

  const isAuthenticated = computed(() => session.getAccessToken() !== null)

  /** Chỉ đọc `permissions` do API trả; `PendingPermission` không bao giờ được cấp nên luôn false. */
  function can(permission: RequiredPermission) {
    const granted: readonly RequiredPermission[] = store.user?.permissions ?? []
    return granted.includes(permission)
  }

  async function login(payload: LoginPayload) {
    const { accessToken } = await api.login(payload)
    session.signIn({ accessToken })
    try {
      // Login không trả Quyền: nạp Tài khoản qua `GET /me`. Chưa có phiên nên không refresh.
      await store.loadUser(() => api.me({ noRefresh: true }))
    } catch (error) {
      // BE đã cấp refresh cookie → thu hồi ngay để F5 không tự đăng nhập lại.
      await endSession({ revoke: true })
      throw isRejected(error) ? new ApiError(error.status, ErrorCode.ACCOUNT_UNAVAILABLE, error.message) : error
    }
  }

  /** Xoá state cục bộ; `revoke` = báo BE thu hồi refresh cookie. Best-effort: lỗi thu hồi không chặn đăng xuất. */
  async function endSession({ revoke }: { revoke: boolean }) {
    if (revoke) await api.logout().catch(() => undefined)
    store.clearUser()
    await session.logout()
  }

  /**
   * Nạp user hiện tại. 401/403 (phiên chết hoặc bị từ chối) → kết thúc phiên và thu hồi cookie.
   * Lỗi khác (mạng, 5xx) ném tiếp: giữ phiên, để router báo lỗi thay vì đăng xuất oan.
   */
  async function loadUserOrEndSession() {
    try {
      await store.loadUser(() => loadSessionAccount.mutateAsync())
      return true
    } catch (error) {
      if (!isRejected(error)) throw error
      await endSession({ revoke: true })
      return false
    }
  }

  /** Sau tải lại trang, access token được phục hồi qua HttpOnly refresh cookie. */
  async function restoreSession() {
    if (isAuthenticated.value) return true
    const token = await session.restore()
    if (!token) return false
    return loadUserOrEndSession()
  }

  /** Guard gọi trước khi kiểm tra permission: đảm bảo có cả token lẫn user. */
  async function ensureUser() {
    if (!(await restoreSession())) return
    if (!store.user) await loadUserOrEndSession()
  }

  /** Sửa hồ sơ của chính mình; Backend trả Tài khoản đã cập nhật. */
  async function updateProfile(payload: UpdateMePayload) {
    store.setUser(await api.updateMe(payload))
  }

  /** Đổi mật khẩu: Backend đăng xuất mọi thiết bị khác và cấp token mới cho phiên này. */
  async function changePassword(payload: ChangePasswordPayload) {
    const { accessToken } = await api.changePassword(payload)
    session.signIn({ accessToken })
  }

  function logout() {
    return endSession({ revoke: true })
  }

  /** Đăng xuất khỏi mọi thiết bị (US-1205). Best-effort như logout: state cục bộ luôn được xoá. */
  async function logoutAll() {
    await api.logoutAll().catch(() => undefined)
    store.clearUser()
    await session.logout()
  }

  return {
    user: readonly(computed(() => store.user)),
    isAuthenticated,
    can,
    ensureUser,
    changePassword,
    login,
    logout,
    logoutAll,
    restoreSession,
    updateProfile,
  }
}
