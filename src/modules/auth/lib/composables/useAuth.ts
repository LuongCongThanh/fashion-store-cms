import { useQueryClient } from '@tanstack/vue-query'
import { computed, readonly } from 'vue'

import { useAuthApi } from '@modules/auth/lib/api/auth.api'
import { useLoadSessionAccount, useSignOut } from '@modules/auth/lib/queries/useAuthMutations'
import { useAuthStore } from '@modules/auth/lib/stores/auth.store'
import { ApiError, isApiError } from '@shared/api/errors/apiError'
import { ErrorCode } from '@shared/api/errors/errorCode'
import { useSession } from '@shared/api/session/session'

import type {
  ChangePasswordPayload,
  LoginPayload,
  SetPasswordPayload,
  UpdateMePayload,
} from '@modules/auth/lib/api/auth.api'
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
  const queryClient = useQueryClient()
  // Nạp Tài khoản của phiên đang có (guard, F5). Backend từ chối Tài khoản Khách hàng ngay ở `POST /auth/login`
  // (`X-Client-Surface: backoffice`, BR-AUTH-08), nên CMS không tự chặn theo loại tài khoản.
  const loadSessionAccount = useLoadSessionAccount()
  const runSignOut = useSignOut()

  const isAuthenticated = computed(() => session.getAccessToken() !== null)

  /** Chỉ đọc `permissions` do API trả; `PendingPermission` không bao giờ được cấp nên luôn false. */
  function can(permission: RequiredPermission) {
    const granted: readonly RequiredPermission[] = store.user?.permissions ?? []
    return granted.includes(permission)
  }

  /** Mở phiên từ access token Backend vừa cấp (đăng nhập, đặt mật khẩu từ link email), rồi nạp Tài khoản. */
  async function openSession(accessToken: string) {
    session.signIn({ accessToken })
    try {
      // Response không mang Quyền: nạp Tài khoản qua `GET /me`. Phiên vừa mở nên không refresh.
      await store.loadUser(() => api.me({ noRefresh: true }))
    } catch (error) {
      // BE đã cấp refresh cookie → thu hồi ngay để F5 không tự đăng nhập lại.
      await endSession({ revoke: true })
      throw isRejected(error) ? new ApiError(error.status, ErrorCode.ACCOUNT_UNAVAILABLE, error.message) : error
    }
  }

  async function login(payload: LoginPayload) {
    const { accessToken } = await api.login(payload)
    await openSession(accessToken)
  }

  /**
   * Đặt mật khẩu từ link Lời mời hoặc đặt lại (US-1201, US-1203): Backend cấp phiên cho Tài khoản của link.
   * Phiên đang có (nếu có) bị thay bằng phiên này.
   */
  async function setPassword(payload: SetPasswordPayload) {
    const { accessToken } = await api.setPassword(payload)
    if (isAuthenticated.value) {
      // Link của Tài khoản khác: bỏ Tài khoản và Query cache của phiên cũ (CMS-AUTH-03.b), không về trang đăng nhập.
      store.clearUser()
      queryClient.clear()
    }
    await openSession(accessToken)
  }

  /**
   * CMS tự kết thúc phiên (nạp Tài khoản lỗi): xoá state cục bộ; `revoke` = báo BE thu hồi refresh cookie.
   * Best-effort: lỗi thu hồi không chặn. Người dùng bấm đăng xuất thì đi qua `signOut`.
   */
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
      await store.loadUser(loadSessionAccount)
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

  /**
   * Gọi lệnh thu hồi phiên. Access token hết hạn (401) thì lấy token mới rồi gọi lại, mỗi việc đúng một lần;
   * refresh bị từ chối nghĩa là phiên đã chết, không còn gì để thu hồi.
   */
  async function revokeSession(revoke: () => Promise<void>) {
    try {
      await revoke()
    } catch (error) {
      if (!isApiError(error) || error.status !== 401) throw error
      if (await session.refresh({ silent: true })) await revoke()
    }
  }

  /**
   * Người dùng đăng xuất: state cục bộ luôn được xoá và về trang đăng nhập. Không thu hồi được phiên thì mutation báo
   * phiên có thể còn mở; lỗi đã báo nên không ném tiếp cho view.
   */
  async function signOut(revoke: () => Promise<void>) {
    await runSignOut(async () => {
      try {
        await revokeSession(revoke)
      } catch (error) {
        throw isApiError(error) ? new ApiError(error.status, ErrorCode.SESSION_NOT_REVOKED, error.message) : error
      } finally {
        await endSession({ revoke: false })
      }
    }).catch(() => undefined)
  }

  function logout() {
    return signOut(api.logout)
  }

  /** Đăng xuất khỏi mọi thiết bị (US-1205). */
  function logoutAll() {
    return signOut(api.logoutAll)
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
    setPassword,
    updateProfile,
  }
}
