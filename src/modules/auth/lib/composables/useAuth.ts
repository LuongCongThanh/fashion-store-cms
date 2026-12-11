import { computed, readonly } from 'vue'

import { useAuthApi } from '@modules/auth/lib/api/auth.api'
import { useAuthMutations } from '@modules/auth/lib/queries/useAuthMutations'
import { useAuthStore } from '@modules/auth/lib/stores/auth.store'
import { isApiError } from '@shared/api/errors/apiError'
import { useSession } from '@shared/api/session/session'

import type {
  ChangePasswordPayload,
  LoginPayload,
  SetPasswordPayload,
  UpdateMePayload,
} from '@modules/auth/lib/api/auth.api'
import type { RequiredPermission } from '@modules/auth/lib/types/permission.types'

/** Interface công khai chính của module auth (public entry, ADR 0003). Bọc Session (§M.2). */
export function useAuth() {
  const session = useSession()
  const store = useAuthStore()
  const api = useAuthApi()
  const mutations = useAuthMutations(api)
  // Backend từ chối Tài khoản Khách hàng ngay ở `POST /auth/login` vì CMS khai `X-Client-Surface: backoffice`
  // (BR-AUTH-08), nên CMS không tự chặn theo loại tài khoản.
  const fetchUser = () => api.me()

  const isAuthenticated = computed(() => session.getAccessToken() !== null)

  /** Chỉ đọc `permissions` do API trả; `PendingPermission` không bao giờ được cấp nên luôn false. */
  function can(permission: RequiredPermission) {
    const granted: readonly RequiredPermission[] = store.user?.permissions ?? []
    return granted.includes(permission)
  }

  async function login(payload: LoginPayload) {
    const result = await mutations.login.mutateAsync(payload)
    session.signIn({ accessToken: result.accessToken })
    try {
      // Login không trả Quyền: nạp Tài khoản và Quyền qua `GET /me`.
      await store.loadUser(fetchUser)
    } catch (error) {
      // BE đã cấp refresh cookie → thu hồi ngay để F5 không tự đăng nhập lại.
      await endSession({ revoke: true })
      throw error
    }
  }

  /** Xoá state cục bộ; `revoke` = báo BE thu hồi refresh cookie. Best-effort: lỗi thu hồi không chặn đăng xuất. */
  async function endSession({ revoke }: { revoke: boolean }) {
    if (revoke) await mutations.logout.mutateAsync().catch(() => undefined)
    store.clearUser()
    await session.logout()
  }

  /**
   * Nạp user hiện tại. 401/403 (phiên chết hoặc bị từ chối) → kết thúc phiên và thu hồi cookie.
   * Lỗi khác (mạng, 5xx) ném tiếp: giữ phiên, để router báo lỗi thay vì đăng xuất oan.
   */
  async function loadUserOrEndSession() {
    try {
      await store.loadUser(fetchUser)
      return true
    } catch (error) {
      if (!isApiError(error) || (error.status !== 401 && error.status !== 403)) throw error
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

  /** Gửi email đặt lại mật khẩu. Không cho biết email có tồn tại hay không. */
  async function requestPasswordReset(email: string) {
    await mutations.forgotPassword.mutateAsync({ email })
  }

  /** Đặt mật khẩu từ link email (Lời mời hoặc đặt lại mật khẩu). */
  async function setPassword(payload: SetPasswordPayload) {
    await mutations.setPassword.mutateAsync(payload)
  }

  /** Sửa hồ sơ của chính mình; Backend trả Tài khoản đã cập nhật. */
  async function updateProfile(payload: UpdateMePayload) {
    store.setUser(await mutations.updateMe.mutateAsync(payload))
  }

  /** Đổi mật khẩu: Backend đăng xuất mọi thiết bị khác và cấp token mới cho phiên này. */
  async function changePassword(payload: ChangePasswordPayload) {
    const result = await mutations.changePassword.mutateAsync(payload)
    session.signIn({ accessToken: result.accessToken })
  }

  function logout() {
    return endSession({ revoke: true })
  }

  /** Đăng xuất khỏi mọi thiết bị (US-1205). Best-effort như logout: state cục bộ luôn được xoá. */
  async function logoutAll() {
    await mutations.logoutAll.mutateAsync().catch(() => undefined)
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
    requestPasswordReset,
    restoreSession,
    setPassword,
    updateProfile,
  }
}
